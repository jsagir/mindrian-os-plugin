#!/usr/bin/env node
'use strict';
/**
 * QA NOGA-02 Q-09 (Lane C): /mos:mos-reason sizing, model and backup.
 *
 * The field report: the dispatch planner sized 14 agents on a room where the
 * command ran 4 (the planner counted STATE.md rows with fewer than 5 entries,
 * empty sections included); the planner said one model and the resolver said
 * another; MINTO.md was overwritten with no backup unless --regenerate-all.
 *
 * This test builds a fixture room with 14 weak STATE.md rows, of which only 4
 * sections hold an artifact (one flat, three nested), and checks the ONE reason
 * planner (dispatch-optimizer reason-plan):
 *   1. agents === populated sections (4), empty sections are listed, not dispatched;
 *   2. a flat artifact counts, the same rule the generator's plan phase uses;
 *   3. plan.model is the resolver's model unless plan.downgrade names why not;
 *   4. existing MINTO/FEYNMAN/BRIEF faces are backed up by default before dispatch;
 *   5. --no-backup writes no backup; the plan lists every file a run may change.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const OPT = path.join(REPO, 'lib', 'core', 'dispatch-optimizer.cjs');

let pass = 0;
let fail = 0;
function arm(name, fn) {
  try { fn(); pass++; process.stdout.write('PASS: ' + name + '\n'); } catch (e) {
    fail++; process.stdout.write('FAIL: ' + name + '\n  ' + (e && e.message) + '\n');
  }
}
function must(c, m) { if (!c) throw new Error(m); }

function fixture() {
  const room = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-c-reason-'));
  const all = ['problem-definition', 'market-analysis', 'solution-design', 'business-model',
    'competitive-analysis', 'team', 'team-execution', 'legal-ip', 'financial-model', 'meetings',
    'opportunity-bank'];
  const extra = ['research-notes', 'literature', 'methods'];
  const rows = all.concat(extra).map((s) => '| ' + s + ' | 0 |').join('\n');
  fs.writeFileSync(path.join(room, 'STATE.md'), '# State\n\n| section | entries |\n|---|---|\n' + rows + '\n');
  for (const s of all) fs.mkdirSync(path.join(room, s), { recursive: true });
  // Nested artifacts (Decision 16) in three sections.
  for (const s of ['problem-definition', 'market-analysis', 'solution-design']) {
    const d = path.join(room, s, 'note-one');
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'note-one.md'), '# Note one\n\nA real claim about ' + s + ' that is long enough.\n');
  }
  // One flat artifact (older room layout) in business-model.
  fs.writeFileSync(path.join(room, 'business-model', 'pricing.md'), '# Pricing\n\nA flat artifact still counts.\n');
  // Scaffold-only section: ROOM.md is a system file, not an artifact.
  fs.writeFileSync(path.join(room, 'team', 'ROOM.md'), '# team\n');
  // Existing faces in one section, to be backed up.
  fs.writeFileSync(path.join(room, 'problem-definition', 'MINTO.md'), 'OLD MINTO\n');
  fs.writeFileSync(path.join(room, 'problem-definition', 'FEYNMAN.md'), 'OLD FEYNMAN\n');
  fs.writeFileSync(path.join(room, 'problem-definition', 'BRIEF.md'), 'OLD BRIEF\n');
  return room;
}

function runPlan(room, extraArgs) {
  const out = execFileSync(process.execPath, [OPT, 'reason-plan', room].concat(extraArgs || []), {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
  return JSON.parse(out);
}

arm('reason-plan sizes on populated sections, not on weak STATE.md rows', () => {
  const room = fixture();
  const plan = runPlan(room);
  const names = plan.sections.map((s) => s.section).sort();
  must(plan.agents === 4, 'agents=' + plan.agents + ' sections=' + JSON.stringify(names));
  must(JSON.stringify(names) === JSON.stringify(['business-model', 'market-analysis', 'problem-definition', 'solution-design']),
    'sections=' + JSON.stringify(names));
  must(Array.isArray(plan.skipped_empty) && plan.skipped_empty.indexOf('team') !== -1 && plan.skipped_empty.indexOf('legal-ip') !== -1,
    'skipped_empty=' + JSON.stringify(plan.skipped_empty));
  // The weak-section planner says 14 on this room: the old defect, kept for /mos:act.
  const old = require(OPT).planDispatch(room, { remainingContext: 2000000 });
  must(old.agents === 14, 'fixture no longer reproduces the old count: ' + old.agents);
});

arm('a flat artifact counts (the generator plan-phase rule, not nested-only)', () => {
  const room = fixture();
  const plan = runPlan(room);
  const bm = plan.sections.find((s) => s.section === 'business-model');
  must(bm && bm.artifacts === 1, JSON.stringify(bm));
});

arm('plan.model is the resolver model unless plan.downgrade names the reason', () => {
  const room = fixture();
  const plan = runPlan(room);
  const resolved = require(path.join(REPO, 'lib', 'core', 'model-profiles.cjs')).resolveModel(room, 'framework-runner');
  must(plan.resolved_model === resolved, 'resolved_model=' + plan.resolved_model + ' resolver=' + resolved);
  if (plan.downgrade === null) {
    must(plan.model === resolved, 'model=' + plan.model + ' resolver=' + resolved + ' with no downgrade');
  } else {
    must(plan.downgrade.from === resolved && plan.downgrade.to === plan.model && typeof plan.downgrade.reason === 'string',
      JSON.stringify(plan.downgrade));
  }
  // A large context budget never downgrades 4 agents.
  const roomy = runPlan(room, ['--context', '2000000', '--no-backup']);
  must(roomy.downgrade === null && roomy.model === resolved, JSON.stringify({ m: roomy.model, d: roomy.downgrade }));
});

arm('existing faces are backed up by default before any subagent runs', () => {
  const room = fixture();
  const plan = runPlan(room);
  must(plan.backup && typeof plan.backup.dir === 'string', 'no backup block: ' + JSON.stringify(plan.backup));
  const base = path.join(plan.backup.dir, 'problem-definition');
  must(fs.readFileSync(path.join(base, 'MINTO.md'), 'utf8') === 'OLD MINTO\n', 'MINTO not backed up');
  must(fs.readFileSync(path.join(base, 'FEYNMAN.md'), 'utf8') === 'OLD FEYNMAN\n', 'FEYNMAN not backed up');
  must(fs.readFileSync(path.join(base, 'BRIEF.md'), 'utf8') === 'OLD BRIEF\n', 'BRIEF not backed up');
  must(plan.backup.files.length === 3, 'files=' + JSON.stringify(plan.backup.files));
  must(plan.backup.dir.indexOf(path.join(room, '.mos-reason-backup')) === 0, 'backup outside the room: ' + plan.backup.dir);
});

arm('--no-backup writes nothing; the plan lists every file a run may change', () => {
  const room = fixture();
  const plan = runPlan(room, ['--no-backup']);
  must(plan.backup === null, 'backup=' + JSON.stringify(plan.backup));
  must(!fs.existsSync(path.join(room, '.mos-reason-backup')), 'backup folder exists');
  const fm = JSON.stringify(plan.files_may_change);
  for (const f of ['MINTO.md', 'FEYNMAN.md', 'BRIEF.md', 'brain-derivation-queue.json', '.hsi-results.json', '.hsi-cache.json']) {
    must(fm.indexOf(f) !== -1, 'files_may_change misses ' + f + ': ' + fm);
  }
});

arm('--section narrows to one section; an empty named section dispatches nothing', () => {
  const room = fixture();
  const one = runPlan(room, ['--section', 'market-analysis', '--no-backup']);
  must(one.agents === 1 && one.sections[0].section === 'market-analysis', JSON.stringify(one.sections));
  const empty = runPlan(room, ['--section', 'legal-ip', '--no-backup']);
  must(empty.agents === 0 && empty.skipped_empty.indexOf('legal-ip') !== -1, JSON.stringify(empty));
});

process.stdout.write('\nqa-noga02-c reason-plan: PASS=' + pass + ' FAIL=' + fail + '\n');
process.exit(fail === 0 ? 0 : 1);
