#!/usr/bin/env node
'use strict';
// Phase 416 lane L6 (finding F5): the research question check names the true reason.
//   Q1. the two refused QA 5a question sets (tests/fixtures/416/qa-5a-question-sets.json): no restatement warning.
//       Set 1 is still refused (d00, the plan asks only the stated question); set 2 is still uncovered.
//   Q2. a leaf that repeats the stated question still warns.
//   Q3. a set whose only beyond-leaf lacks researchable: true fails d00 with the new reason, and the reason
//       renders the leaf words, not the leaf id.
//   Q4. the d00 line of each case names its own reason in plain words.
//   Q8. the sibling overlap rule of issue-tree uses the same stop list and a ratio.
//   Q6, Q7. the planner card and the authoring line carry that reason (planner.cjs).
// Plain Node script, no network, no room. Exit 0 when all checks pass, 1 when one fails.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const T = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'question-templates.cjs'));
const Y = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'pyramid.cjs'));
const JL = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'job-lines.cjs'));
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', '416', 'qa-5a-question-sets.json'), 'utf8'));

let failed = 0;
function check(name, fn) {
  try {
    fn();
    console.log('ok: ' + name);
  } catch (e) {
    failed += 1;
    console.log('FAIL: ' + name + ' -- ' + (e && e.message ? e.message : String(e)));
  }
}

const clone = (o) => JSON.parse(JSON.stringify(o));
function run(qs) {
  const template = T.TEMPLATES[qs.template_id];
  const built = Y.buildPyramid(qs, { template: template, structure: {}, rung: 'IllDefined' });
  assert.ok(built && built.ok, 'buildPyramid ok: ' + JSON.stringify(built && built.errors));
  const c = Y.checkPyramid(built.pyramid, built.leaves, { template: template });
  return { built, c, plan: { leaves: built.leaves } };
}

const set1 = FIX.sets[0].question_set;
const set2 = FIX.sets[1].question_set;

check('Q1a. set 1: no restatement warning; d00 still fails, with the reason "only the stated question"', () => {
  const { c } = run(clone(set1));
  assert.deepStrictEqual(c.restatement_warnings, []);
  assert.strictEqual(c.d00.passes, false);
  assert.ok(c.errors.indexOf('d00_failed') !== -1, 'd00_failed stays');
  assert.strictEqual(c.d00.reason_code, 'only_stated');
  assert.strictEqual(c.d00.reason, 'the plan asks only the stated question: no question goes beyond it');
});

check('Q1b. set 2: no restatement warning; the five cause categories stay uncovered', () => {
  const { c } = run(clone(set2));
  assert.deepStrictEqual(c.restatement_warnings, [], JSON.stringify(c.restatement_warnings));
  assert.ok(c.mece.warnings.every((w) => w.indexOf('repeats the stated question') === -1), 'no restatement in the surfaced warnings');
  assert.strictEqual(c.d00.passes, true);
  const unc = c.errors.filter((e) => e.indexOf('uncovered:') === 0);
  assert.strictEqual(unc.length, 5, 'five uncovered cause categories: ' + JSON.stringify(c.errors));
  assert.strictEqual(c.status, 'incomplete');
});

check('Q2. a leaf that repeats the stated question still warns', () => {
  const qs = clone(set2);
  qs.leaves[1].question = qs.stated_question;
  const { c, plan } = run(qs);
  assert.strictEqual(c.restatement_warnings.length, 1, JSON.stringify(c.restatement_warnings));
  assert.ok(c.restatement_warnings[0].indexOf('Leaf L2 repeats the stated question') === 0);
  assert.ok(JL.plainWarning(c.restatement_warnings[0], plan).indexOf('The question "Why do people abandon at the first intake form" repeats') === 0);
  const near = clone(set2);
  near.leaves[1].question = 'Why do people abandon the first intake form?';
  assert.strictEqual(run(near).c.restatement_warnings.length, 1, 'a near copy warns too');
});

check('Q3. the only beyond-leaf lacks researchable: true -> the new d00 reason, rendered with the leaf words', () => {
  const qs = clone(set2);
  // buildPyramid refuses a leaf with no researchable flag (leaf_researchable_invalid), so the leaf is filed as not
  // researchable with a reason, the shape a navigator can actually send.
  qs.leaves[1].researchable = false;
  qs.leaves[1].not_researchable_reason = 'navigator judgment';
  const { c, plan } = run(qs);
  assert.strictEqual(c.d00.passes, false);
  assert.strictEqual(c.d00.reason_code, 'beyond_not_researchable');
  assert.deepStrictEqual(c.d00.not_researchable_leaf_ids, ['L2']);
  assert.strictEqual(c.d00.reason, 'no question beyond the stated one is marked researchable: L2');
  const line = JL.d00Line(c.d00, plan);
  assert.strictEqual(line, 'No question beyond yours is marked researchable: "Does asking for personal data up front cause people to abandon online forms". '
    + 'Mark it "researchable": true, or add a question you had not asked.');
});

check('Q4. the d00 line for set 1 names the true reason, never "every sub-question restates yours"', () => {
  const { c, plan } = run(clone(set1));
  const line = JL.d00Line(c.d00, plan);
  assert.strictEqual(line, 'Your plan asks only your own question. Add at least one question you had not asked: this run exists to find those.');
  assert.strictEqual(JL.d00Line({ passes: true }, plan), null);
});

check('Q8. sibling overlap (issue-tree validateMECE): set 2 gives no overlap warning; a near copy still warns', () => {
  const IT = require(path.join(ROOT, 'lib', 'core', 'issue-tree.cjs'));
  const { c } = run(clone(set2));
  assert.deepStrictEqual(c.mece.overlap_warnings, [], JSON.stringify(c.mece.overlap_warnings));
  assert.deepStrictEqual(IT.validateMECE([{ label: set2.leaves[0].question }, { label: set2.leaves[1].question }]), []);
  // The test-363 Y8 near copy.
  const near = IT.validateMECE([
    { label: 'L2: What throughput figures do published pathology workflow studies report?' },
    { label: 'L9: What throughput figures do pathology workflow studies report for scanners?' },
  ]);
  assert.strictEqual(near.length, 1, JSON.stringify(near));
  assert.ok(near[0].indexOf('Possible overlap') !== -1);
  // One stop list: the restatement rule reads the same list issue-tree reads.
  assert.ok(IT.MECE_STOP_WORDS instanceof Set && IT.MECE_STOP_WORDS.has('does') && IT.MECE_STOP_WORDS.has('the'));
  const src = fs.readFileSync(path.join(ROOT, 'lib', 'core', 'research-planner', 'pyramid.cjs'), 'utf8');
  assert.ok(src.indexOf("'whom'") === -1 && src.indexOf('MECE_STOP_WORDS') !== -1, 'pyramid.cjs holds no second stop list');
});

// Q6 needs a room folder for buildPlan (it saves the plan). An isolated home holds it.
const iso = H.mkIsolatedHome('416restate');
const PL = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'planner.cjs'));
async function cardOf(qs) {
  const roomDir = fs.mkdtempSync(path.join(iso.roomsHome, 'r-'));
  const built = await PL.buildPlan(roomDir, qs, { mode: 'quick' });
  assert.ok(built && built.ok, 'buildPlan ok: ' + JSON.stringify(built && built.errors));
  const card = PL.cardFor(roomDir, built.plan);
  return { built, card, problems: PL.authoringProblems(built.plan, ['d00_failed']) };
}

const asyncChecks = [];
asyncChecks.push(['Q6. the rendered card and the authoring line for fixture set 1 name the true reason', async () => {
  const { built, card, problems } = await cardOf(clone(set1));
  assert.strictEqual(built.plan.pyramid.d00.reason_code, 'only_stated');
  const body = card.card.body_md;
  assert.ok(body.indexOf('- Your plan asks only your own question. Add at least one question you had not asked: this run exists to find those.') !== -1, body);
  assert.ok(body.indexOf('Every sub-question restates') === -1, 'the old line is gone: ' + body);
  assert.ok(problems.join('\n').indexOf('Your plan asks only your own question.') !== -1, JSON.stringify(problems));
  assert.ok(problems.join('\n').indexOf('Every sub-question restates') === -1, JSON.stringify(problems));
}]);
asyncChecks.push(['Q7. the rendered card for a set whose only beyond-leaf is not researchable names that leaf', async () => {
  const qs = clone(set2);
  qs.leaves[1].researchable = false;
  qs.leaves[1].not_researchable_reason = 'navigator judgment';
  const { built, card } = await cardOf(qs);
  assert.deepStrictEqual(built.plan.pyramid.d00.not_researchable_leaf_ids, ['L2']);
  assert.ok(card.card.body_md.indexOf('- No question beyond yours is marked researchable: "Does asking for personal data up front cause people to abandon online forms".') !== -1, card.card.body_md);
}]);

check('Q5. no em or en dash in the lane files', () => {
  const files = ['lib/core/research-planner/planner.cjs', 'lib/core/issue-tree.cjs', 'lib/core/research-planner/pyramid.cjs', 'lib/core/research-planner/job-lines.cjs', 'tests/test-416-restatement.cjs'];
  assert.deepStrictEqual(H.dashGuard(files.map((f) => path.join(ROOT, f))), []);
});

(async () => {
  for (const [name, fn] of asyncChecks) {
    try { await fn(); console.log('ok: ' + name); } catch (e) { failed += 1; console.log('FAIL: ' + name + ' -- ' + (e && e.message ? e.message : String(e))); }
  }
  console.log(failed === 0 ? 'PASS test-416-restatement' : 'FAIL test-416-restatement: ' + failed + ' check(s) failed');
  process.exit(failed === 0 ? 0 : 1);
})();
