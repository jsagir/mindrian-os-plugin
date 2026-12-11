'use strict';
// Phase 408 plan 03: legs for the pure module lib/core/opportunity-pyramid.cjs.
// Design docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4, sections 4 and 5;
// tests T4, T5, T6, T9 (module half) and T20 (render half). No room, no network.
// Run: node tests/test-408-module.cjs

const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const FIX = path.join(__dirname, 'fixtures', '408');

let passed = 0;
let failed = 0;
function check(name, cond, detail) {
  if (cond) {
    passed += 1;
    console.log('ok   ' + name);
  } else {
    failed += 1;
    console.log('FAIL ' + name + (detail !== undefined ? '  ' + JSON.stringify(detail) : ''));
  }
}

let m = null;
try {
  m = require(path.join(ROOT, 'lib', 'core', 'opportunity-pyramid.cjs'));
} catch (e) {
  check('the module loads', false, String(e && e.message));
  console.log('passed=' + passed + ' failed=' + failed);
  process.exit(1);
}

const REC3 = require(path.join(FIX, 'record-3.json'));
const REC2 = require(path.join(FIX, 'record-2.json'));
const copy = (x) => JSON.parse(JSON.stringify(x));
const r3 = () => copy(REC3);
const r2 = () => copy(REC2);

function rulesOf(rec) {
  const res = m.checkRecord(rec);
  return { ok: res.ok, rules: res.failures.map((f) => f.rule), failures: res.failures };
}
function failsRule(name, rec, rule) {
  const r = rulesOf(rec);
  check(name, r.ok === false && r.rules.includes(rule), r.failures.slice(0, 4));
}
function passes(name, rec) {
  const r = rulesOf(rec);
  check(name, r.ok === true && r.failures.length === 0, r.failures.slice(0, 4));
}

// A record with n categories built from record-3 (n from 1 to 6): each added category
// copies category 3 with a new name and implication.
const EXTRA = ['Suppliers', 'Regulators', 'Investors'];
const EXTRA_IMPL = ['A supplier pact that shares the slack', 'A compliance window that holds', 'A funding case built on reliability'];
function withCategories(n) {
  const r = r3();
  const mc = r.mece.categories;
  const base = { mc: copy(mc[2]), l2: copy(r.pyramid.l2[2]), l3: copy(r.pyramid.l3[2]) };
  while (mc.length > n) {
    mc.pop(); r.pyramid.l2.pop(); r.pyramid.l3.pop();
  }
  let i = 0;
  while (mc.length < n) {
    const name = EXTRA[i];
    const c = copy(base.mc); c.name = name; mc.push(c);
    const a = copy(base.l2); a.category = name; a.implication = EXTRA_IMPL[i]; r.pyramid.l2.push(a);
    const b = copy(base.l3); b.category = name; r.pyramid.l3.push(b);
    i += 1;
  }
  r.mece.validation.ce.coverage = mc.map((x) => ({ element: x.scope, category: x.name }));
  r.mece.validation.level.levels = mc.map((x) => ({ category: x.name, level: 'tactical' }));
  return r;
}

// ---------------------------------------------------------------- Task 1: T4, T5

// M1
passes('M1 record-3 passes every check', r3());
passes('M1 record-2 passes every check', r2());

// M2 rule 1
{
  let r = r3(); delete r.errc; failsRule('M2 rule 1: a missing required key', r, 1);
  r = r3(); r.extra = 'x'; failsRule('M2 rule 1: an unknown top-level key', r, 1);
  r = r3(); r.phase0.complexity = 7; failsRule('M2 rule 1: a wrong type', r, 1);
  r = r3(); r.characterization.value = 'speed'; failsRule('M2 rule 1: a bad enum value (characterization.value speed)', r, 1);
  r = r3(); r.room_sources = Array.from({ length: 21 }, (_, i) => ({ node_id: 'research/s' + i, label: 's' + i }));
  failsRule('M2 rule 1: room_sources with 21 items', r, 1);
  r = r3(); r.phase0.candidate_frameworks = r.phase0.candidate_frameworks.slice(0, 1);
  failsRule('M2 rule 1: candidate_frameworks with 1 item', r, 1);
  r = r3(); r.scqa.rejected_questions.push({ text: 'Another question?', why: 'too narrow' });
  failsRule('M2 rule 1: rejected_questions with 3 items', r, 1);
  r = r3(); r.created = '2026-13-40'; failsRule('M2 rule 1: created 2026-13-40', r, 1);
  r = r3(); r.topic = 'ab'; failsRule('M2 rule 1: a topic of 2 characters', r, 1);
}

// M3 rule 2
{
  let r = r3(); r.phase1.stated.tone = 'We recommend calm'; failsRule('M3 rule 2: lexicon phrase in a nested string', r, 2);
  r = r3(); r.scqa.complication.complication += ' we RECOMMEND a change.'; failsRule('M3 rule 2: inside scqa.complication (case-insensitive)', r, 2);
  r = r3(); r.pyramid.l3[1].points[0].suggests = 'We recommend an earlier signal'; failsRule('M3 rule 2: inside an l3 suggests', r, 2);
  r = r3(); r.errc.create = 'a firm window with a DEADLINE'; failsRule('M3 rule 2: deadline anywhere', r, 2);
}

// M4 rule 3
{
  let r = r3(); r.pyramid.l3[0].points[0].tag = 'room:missing'; failsRule('M4 rule 3: room tag not in room_sources', r, 3);
  r = r3(); r.pyramid.l3[1].points[0].tag = 'web'; failsRule('M4 rule 3: tag web', r, 3);
}

// M5 rule 4
{
  let r = r3(); r.pyramid.l3[1].points[0].text = 'The plan is fixed 2 days ahead'; failsRule('M5 rule 4: a digit in a reasoning text', r, 4);
  r = r3(); r.pyramid.l3[1].points[0].suggests = 'about 3 shifts late'; failsRule('M5 rule 4: a digit in a reasoning suggests', r, 4);
  r = r3(); r.pyramid.l2[0].insight = 'Cover fails 4 times'; failsRule('M5 rule 4: a digit in an l2 string', r, 4);
  r = r3(); r.pyramid.l1.transforms_because = 'it saves 5 percent'; failsRule('M5 rule 4: a digit in an l1 string', r, 4);
  r = r3(); r.pyramid.l3[0].points[0].suggests = 'Monday cover fails 9 times'; passes('M5 rule 4: a digit in a room-tagged point passes', r);
}

// M6 rule 5
{
  failsRule('M6 rule 5: 1 category', withCategories(1), 5);
  failsRule('M6 rule 5: 6 categories', withCategories(6), 5);
  passes('M6 rule 5: 5 categories pass', withCategories(5));
  let r = r3(); r.pyramid.l2.pop(); failsRule('M6 rule 5: l2 count differs from the category count', r, 5);
  r = r3(); r.pyramid.l3.pop(); failsRule('M6 rule 5: l3 group count differs from the category count', r, 5);
  r = r3(); r.pyramid.l3[1].points = r.pyramid.l3[1].points.slice(0, 1); failsRule('M6 rule 5: a group with 1 point', r, 5);
  r = r3(); const p = r.pyramid.l3[1].points[0];
  r.pyramid.l3[1].points = [copy(p), copy(p), copy(p), copy(p), copy(p)];
  failsRule('M6 rule 5: a group with 5 points', r, 5);
}

// M7 rule 6 (with the 408-01 note: two items with one OPPORTUNITY_NODE_ID in one payload)
{
  let r = r3(); r.pyramid.l2[1].implication = '  ' + r.pyramid.l2[0].implication + ' ';
  failsRule('M7 rule 6: two equal implications after trim', r, 6);
  r = r3(); r.pyramid.l2[0].implication = 'a'.repeat(101); failsRule('M7 rule 6: an implication of 101 characters', r, 6);
  r = r3(); r.pyramid.l2[0].implication = '   '; failsRule('M7 rule 6: an empty implication', r, 6);
  r = r3(); r.pyramid.l2[0].implication = 'xAa'; r.pyramid.l2[1].implication = 'xBB';
  const nav = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const sid = 'pyramid-' + m.recordSha256(r).slice(0, 16);
  check('M7 setup: xAa and xBB give one OPPORTUNITY_NODE_ID', nav.OPPORTUNITY_NODE_ID(sid, 'xAa') === nav.OPPORTUNITY_NODE_ID(sid, 'xBB'));
  failsRule('M7 rule 6: xAa and xBB collide on OPPORTUNITY_NODE_ID', r, 6);
  const f = rulesOf(r).failures.find((x) => x.rule === 6);
  check('M7 rule 6: the collision failure names the node id', !!f && /OPPORTUNITY_NODE_ID|node id/i.test(f.reason), f);
  r = r3(); r.pyramid.l2[0].implication = 'a'.repeat(100); passes('M7 rule 6: an implication of exactly 100 characters passes', r);
}

// M8 rule 7
{
  let r = r3(); r.mece.cycles = 0; failsRule('M8 rule 7: mece.cycles 0', r, 7);
  r = r3(); r.mece.cycles = 4; failsRule('M8 rule 7: mece.cycles 4', r, 7);
  r = r3(); r.pyramid.validation.cycles = 3; r.pyramid.validation.horizontal = 'fail'; r.transparency.limits = [];
  failsRule('M8 rule 7: pyramid fail at cycle 3 with no limits', r, 7);
  r.transparency.limits = ['the horizontal rule still fails after three cycles'];
  passes('M8 rule 7: the same with one limits line passes', r);
  r = r3(); r.mece.cycles = 3; r.mece.validation.ce.verdict = 'fail'; r.transparency.limits = [];
  failsRule('M8 rule 7: mece fail at cycle 3 with no limits', r, 7);
}

// M9 rule 8
{
  let r = r3(); r.errc.reduce = 'Friday overtime \u2014 mostly'; failsRule('M9 rule 8: an em dash', r, 8);
  r = r3(); r.phase1.stated.history = 'from spring \u2013 summer'; failsRule('M9 rule 8: an en dash', r, 8);
  r = r3(); r.transparency.decisions = ['chose the map \u{1F680}']; failsRule('M9 rule 8: an emoji', r, 8);
  r = r3(); r.scqa.situation = 'A factory \u2502 two buyers'; failsRule('M9 rule 8: a box-drawing character', r, 8);
}

// M10 rule 9
{
  const r = r3(); r.mece.input_question = r.mece.input_question + ' now'; failsRule('M10 rule 9: input_question differs from scqa.question', r, 9);
}

// M11 rule 10
{
  let r = r3(); r.topic = 'Missing the window\nagain'; failsRule('M11 rule 10: a newline in the topic', r, 10);
  r = r3(); r.topic = 'Missing the\twindow'; failsRule('M11 rule 10: a tab in the topic', r, 10);
  r = r3(); r.topic = 'Missing the window\u007f'; failsRule('M11 rule 10: U+007F in the topic', r, 10);
}

// M12 T5 agent JSON
{
  const vok = (job, x) => m.validateAgentRecord(job, x).ok;
  const comp = () => copy(REC3.scqa.complication);
  const mece = () => { const x = copy(REC3.mece); delete x.cycles; delete x.phase0_comparison; return x; };
  check('M12 complication of record-3 passes', vok('complication', comp()), m.validateAgentRecord('complication', comp()).failures);
  let x = comp(); delete x.thoughts.contrarian; check('M12 complication: a missing thought key fails', !vok('complication', x));
  x = comp(); x.paradox_type = 'surprise'; check('M12 complication: paradox_type surprise fails', !vok('complication', x));
  x = comp(); x.job = 'mece'; check('M12 complication: job value mece fails', !vok('complication', x));
  x = comp(); x.complication = 'one\n\ntwo\n\nthree'; check('M12 complication: three paragraphs fail', !vok('complication', x));
  check('M12 mece of record-3 passes', vok('mece', mece()), m.validateAgentRecord('mece', mece()).failures);
  let y = mece(); y.framework_type = 'other'; check('M12 mece: framework_type other fails', !vok('mece', y));
  y = mece(); y.categories = y.categories.slice(0, 1); check('M12 mece: 1 category fails', !vok('mece', y));
  y = mece(); while (y.categories.length < 6) y.categories.push(copy(y.categories[0])); check('M12 mece: 6 categories fail', !vok('mece', y));
  y = mece(); y.validation.me.verdict = 'maybe'; check('M12 mece: verdict maybe fails', !vok('mece', y));
  y = mece(); y.validation.level.levels[0].level = 'global'; check('M12 mece: level global fails', !vok('mece', y));
  y = mece(); y.categories[0].key_questions = []; check('M12 mece: empty key_questions fails', !vok('mece', y));
  const res = m.validateAgentRecord('mece', Object.assign(mece(), { framework_type: 'other' }));
  check('M12 a failure carries a path and a reason', res.failures.length > 0 && typeof res.failures[0].path === 'string' && typeof res.failures[0].reason === 'string', res.failures);
}

// Constants and skeletons of the interface
{
  check('constants: SCHEMA', m.SCHEMA === 'mos.opportunity-pyramid/1');
  check('constants: NO_ANSWER_LEXICON has the 12 phrases in order', JSON.stringify(m.NO_ANSWER_LEXICON) === JSON.stringify([
    'we recommend', 'i recommend', 'you should', 'you must', 'the answer is', 'the best option',
    'the right choice', 'our recommendation', 'next steps', 'action plan', 'owner:', 'deadline']));
  check('constants: METHOD_LINE is the decision 18 line', m.METHOD_LINE === 'These steps come from the MindrianOS method text, not from Theo this time.');
  check('constants: NAME_MAX 100, MAX_CYCLES 3, ATTEMPT_MAX 99', m.NAME_MAX === 100 && m.MAX_CYCLES === 3 && m.ATTEMPT_MAX === 99);
  check('constants: OWNER_TEXT_SHA256', m.OWNER_TEXT_SHA256 === 'de13e764d85ad52abdeda405505d1ce4c1f0f6b9264c20a2bfc2e894ad72d9de');
  check('constants: THEO_RECIPE', m.THEO_RECIPE === 'minto-opportunity-pyramid@1 (authoring check)');
  check('skeleton: RECORD_SKELETON top-level keys are section K', JSON.stringify(Object.keys(m.RECORD_SKELETON)) === JSON.stringify(
    ['schema', 'topic', 'created', 'room_sources', 'phase0', 'phase1', 'scqa', 'mece', 'pyramid', 'errc', 'characterization', 'transparency']));
  check('skeleton: AGENT_SKELETONS complication and mece', !!m.AGENT_SKELETONS && JSON.stringify(Object.keys(m.AGENT_SKELETONS.complication)) === JSON.stringify(
    ['job', 'thoughts', 'paradox_type', 'conventional_view', 'reframed_view', 'complication'])
    && JSON.stringify(Object.keys(m.AGENT_SKELETONS.mece)) === JSON.stringify(
      ['job', 'input_question', 'framework_type', 'framework_name', 'thoughts', 'categories', 'validation', 'alternatives']));
  check('skeleton: frozen', Object.isFrozen(m.RECORD_SKELETON) && Object.isFrozen(m.AGENT_SKELETONS));
  check('canonicalJson sorts keys and drops whitespace', m.canonicalJson({ b: 1, a: [2, { d: 1, c: 'x' }] }) === '{"a":[2,{"c":"x","d":1}],"b":1}');
  check('recordSha256 is 64 hex', /^[0-9a-f]{64}$/.test(m.recordSha256(r3())));
}

// ---------------------------------------------------------------- end
console.log('passed=' + passed + ' failed=' + failed);
process.exit(failed === 0 ? 0 : 1);
