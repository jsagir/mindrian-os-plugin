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
  let x = comp(); delete x.worksheet.contrarian; check('M12 complication: a missing worksheet row fails', !vok('complication', x));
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
    ['job', 'worksheet', 'paradox_type', 'conventional_view', 'reframed_view', 'complication'])
    && JSON.stringify(Object.keys(m.AGENT_SKELETONS.mece)) === JSON.stringify(
      ['job', 'input_question', 'framework_type', 'framework_name', 'worksheet', 'categories', 'validation', 'alternatives']));
  check('skeleton: frozen', Object.isFrozen(m.RECORD_SKELETON) && Object.isFrozen(m.AGENT_SKELETONS));
  check('canonicalJson sorts keys and drops whitespace', m.canonicalJson({ b: 1, a: [2, { d: 1, c: 'x' }] }) === '{"a":[2,{"c":"x","d":1}],"b":1}');
  check('recordSha256 is 64 hex', /^[0-9a-f]{64}$/.test(m.recordSha256(r3())));
}

// ---------------------------------------------------------------- Task 2: T6, T9 (module half)

const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

// M13
{
  const a = r3();
  const b = {};
  for (const k of Object.keys(a).reverse()) b[k] = a[k];
  b.characterization = { position: a.characterization.position, value: a.characterization.value, type: a.characterization.type };
  check('M13 recordSha256 ignores key insertion order', m.recordSha256(a) === m.recordSha256(b));
  const c = r3(); c.errc.raise = c.errc.raise + 's';
  check('M13 recordSha256 changes with one character', m.recordSha256(c) !== m.recordSha256(a));
  const d = r3(); d.pyramid.l3[2].points[1].suggests = d.pyramid.l3[2].points[1].suggests.replace('a', 'A');
  check('M13 recordSha256 changes with one character deep in the tree', m.recordSha256(d) !== m.recordSha256(a));
}

// M14
{
  const r = r3();
  const h = m.recordSha256(r);
  const id = m.identity(r);
  const stem = 'why-the-small-parts-factory-keeps-missin';
  check('M14 record_sha256 and record12', id.record_sha256 === h && id.record12 === h.slice(0, 12));
  check('M14 slug is stem plus record12', id.slug === stem + '-' + h.slice(0, 12), id.slug);
  check('M14 section, filename and rel_path', id.section === 'opportunity-bank/' + id.slug && id.filename === id.slug + '.md'
    && id.rel_path === 'opportunity-bank/' + id.slug + '/' + id.slug + '.md', id);
  check('M14 h1', id.h1 === '# Opportunity pyramid: ' + r.topic);
  check('M14 session_id', id.session_id === 'pyramid-' + h.slice(0, 16));
}

// M15 slug rules
{
  const slugOf = (topic) => { const r = r3(); r.topic = topic; const id = m.identity(r); return id.slug.slice(0, id.slug.length - 13); };
  check('M15 an all-non-ASCII topic gives stem pyramid', slugOf('\u05D1\u05E2\u05D9\u05D4 \u05D1\u05DE\u05E4\u05E2\u05DC') === 'pyramid');
  const cut = slugOf('a'.repeat(39) + ' bcd');
  check('M15 a 40-character cut that ends in a hyphen leaves no trailing hyphen', cut === 'a'.repeat(39), cut);
  const full = (() => { const r = r3(); r.topic = 'a'.repeat(39) + ' bcd'; return m.identity(r).slug; })();
  check('M15 no double hyphen in the slug', !full.includes('--'), full);
  check('M15 runs of punctuation collapse to one hyphen', slugOf('Cost?!  & Speed...  (now)') === 'cost-speed-now', slugOf('Cost?!  & Speed...  (now)'));
  check('M15 upper case becomes lower case', slugOf('ABC Factory') === 'abc-factory');
}

// M16 (T6)
{
  const r = r3();
  const c1 = m.candidates(r);
  const c2 = m.candidates(r3());
  check('M16 3 candidates in L2 order', c1.length === 3 && c1.map((c) => c.n).join() === '1,2,3'
    && c1.every((c, i) => c.name === REC3.pyramid.l2[i].implication.trim() && c.category === REC3.pyramid.l2[i].category), c1);
  check('M16 option ids are cand-<n>- plus 8 hex of sha256(name)', c1.every((c) => c.option_id === 'cand-' + c.n + '-' + sha(c.name).slice(0, 8)));
  check('M16 optionId matches candidates', c1.every((c) => m.optionId(c.n, c.name) === c.option_id));
  check('M16 ids are stable across two calls', JSON.stringify(c1) === JSON.stringify(c2));
  check('M16 the gate id is stable across two calls', m.buildCard(r, 1, 1).args.gate_id === m.buildCard(r3(), 1, 1).args.gate_id);
  const t = r3(); t.pyramid.l2[1].implication = 'A planning signal that hears absence early';
  const ct = m.candidates(t);
  check('M16 changing one implication changes that option id only', ct[1].option_id !== c1[1].option_id
    && ct[0].option_id === c1[0].option_id && ct[2].option_id === c1[2].option_id);
  const g1 = m.buildCard(r, 1, 1).args.gate_id;
  const g2 = m.buildCard(t, 1, 1).args.gate_id;
  const g3 = m.buildCard(r, 2, 1).args.gate_id;
  const g4 = m.buildCard(t, 2, 1).args.gate_id;
  check('M16 changing one implication changes record12 of every gate id', m.parseGateId(g1).record12 !== m.parseGateId(g2).record12
    && m.parseGateId(g3).record12 !== m.parseGateId(g4).record12);
  // A trimmed name: the label, the hash and the name are one string.
  const w = r3(); w.pyramid.l2[0].implication = '  ' + w.pyramid.l2[0].implication + '  ';
  check('M16 the name is the trimmed implication', m.candidates(w)[0].name === REC3.pyramid.l2[0].implication
    && m.candidates(w)[0].option_id === c1[0].option_id);
}

// M17 card 1
{
  const r = r3();
  const id = m.identity(r);
  const c = m.candidates(r);
  const res = m.buildCard(r, 1, 1);
  const a = res.args || {};
  check('M17 card 1 ok', res.ok === true);
  check('M17 gate_id', a.gate_id === 'opp-pyramid-' + id.record12 + '-c1-a1', a.gate_id);
  check('M17 header, kind, select_mode', a.header === m.CARD_HEADER && a.header === 'Choose what to file from this opportunity pyramid'
    && a.kind === 'general' && a.select_mode === 'multi');
  check('M17 no subject_node_id key', !('subject_node_id' in a));
  check('M17 options', JSON.stringify(a.options) === JSON.stringify([
    { id: c[0].option_id, label: c[0].name }, { id: c[1].option_id, label: c[1].name },
    { id: 'pyramid-only', label: 'File the pyramid' }, { id: 'file-nothing', label: 'File nothing' }]), a.options);
  check('M17 approving', JSON.stringify(a.approving) === JSON.stringify([c[0].option_id, c[1].option_id, 'pyramid-only']), a.approving);
  check('M17 args keys are exactly the interface keys', JSON.stringify(Object.keys(a)) === JSON.stringify(
    ['gate_id', 'header', 'kind', 'select_mode', 'options', 'approving']));
  check('M17 attempt 99 is allowed', m.buildCard(r, 1, 99).ok === true && /-c1-a99$/.test(m.buildCard(r, 1, 99).args.gate_id));
}

// M18 card 2
{
  const r = r3();
  const c = m.candidates(r);
  const res = m.buildCard(r, 2, 1);
  check('M18 card 2 for record-3', res.ok === true && JSON.stringify(res.args.options) === JSON.stringify([
    { id: c[2].option_id, label: c[2].name }, { id: 'skip-these', label: 'Skip these' }])
    && JSON.stringify(res.args.approving) === JSON.stringify([c[2].option_id]), res);
  const r5 = withCategories(5);
  check('M18 setup: the 5-category record passes', m.checkRecord(r5).ok === true, m.checkRecord(r5).failures);
  const c5 = m.candidates(r5);
  const res5 = m.buildCard(r5, 2, 1);
  check('M18 card 2 for 5 categories holds cand-3, cand-4, cand-5 and skip-these', res5.ok === true && res5.args.options.length === 4
    && JSON.stringify(res5.args.options.map((o) => o.id)) === JSON.stringify([c5[2].option_id, c5[3].option_id, c5[4].option_id, 'skip-these'])
    && JSON.stringify(res5.args.approving) === JSON.stringify([c5[2].option_id, c5[3].option_id, c5[4].option_id]), res5);
  const res5c1 = m.buildCard(r5, 1, 1);
  check('M18 card 1 for 5 categories still holds 4 options', res5c1.ok === true && res5c1.args.options.length === 4);
  const nn = m.buildCard(r2(), 2, 1);
  check('M18 card 2 for record-2 is card_not_needed', nn.ok === false && nn.reason === 'card_not_needed', nn);
  for (const n of [2, 3, 4, 5]) {
    const rr = withCategories(n);
    for (const card of [1, 2]) {
      const b = m.buildCard(rr, card, 1);
      if (b.ok) check('M18 no card holds more than 4 options (' + n + ' categories, card ' + card + ')', b.args.options.length <= 4);
    }
  }
}

// M19
{
  const r = r3();
  check('M19 card 3 is invalid_card', m.buildCard(r, 3, 1).reason === 'invalid_card');
  check('M19 card 0 is invalid_card', m.buildCard(r, 0, 1).reason === 'invalid_card');
  check('M19 attempt 0 is invalid_attempt', m.buildCard(r, 1, 0).reason === 'invalid_attempt');
  check('M19 attempt 100 is invalid_attempt', m.buildCard(r, 1, 100).reason === 'invalid_attempt');
  check('M19 attempt 1.5 is invalid_attempt', m.buildCard(r, 1, 1.5).reason === 'invalid_attempt');
}

// M20
{
  const g = m.gateId('0123456789ab', 2, 17);
  check('M20 gateId pattern', g === 'opp-pyramid-0123456789ab-c2-a17');
  check('M20 parseGateId round-trips', JSON.stringify(m.parseGateId(g)) === JSON.stringify({ record12: '0123456789ab', card: 2, attempt: 17 }));
  check('M20 parseGateId of a built card', (() => { const b = m.buildCard(r3(), 1, 4).args.gate_id; const p = m.parseGateId(b); return p && m.gateId(p.record12, p.card, p.attempt) === b; })());
  check('M20 null for opp-pyramid-xyz-c1-a1', m.parseGateId('opp-pyramid-xyz-c1-a1') === null);
  check('M20 null for card 3', m.parseGateId('opp-pyramid-0123456789ab-c3-a1') === null);
  check('M20 null for a missing attempt', m.parseGateId('opp-pyramid-0123456789ab-c1') === null && m.parseGateId('opp-pyramid-0123456789ab-c1-a') === null);
  check('M20 null for attempt 0 and 100', m.parseGateId('opp-pyramid-0123456789ab-c1-a0') === null && m.parseGateId('opp-pyramid-0123456789ab-c1-a100') === null);
  check('M20 null for a non-string', m.parseGateId(null) === null && m.parseGateId(42) === null);
}

// M21 card 1 answers (design 5.2)
{
  const r = r3();
  const a = m.buildCard(r, 1, 1).args;
  const [c1, c2] = m.candidates(r).map((c) => c.option_id);
  const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  check('M21 approve [cand-1]', eq(m.answerMeaning(1, 'approve', [c1], a), { ok: true, files_pyramid: true, candidate_ids: [c1] }), m.answerMeaning(1, 'approve', [c1], a));
  check('M21 approve [pyramid-only]', eq(m.answerMeaning(1, 'approve', ['pyramid-only'], a), { ok: true, files_pyramid: true, candidate_ids: [] }));
  check('M21 approve [cand-1, pyramid-only]', eq(m.answerMeaning(1, 'approve', [c1, 'pyramid-only'], a), { ok: true, files_pyramid: true, candidate_ids: [c1] }));
  check('M21 approve [cand-2, cand-1] keeps card order', eq(m.answerMeaning(1, 'approve', [c2, c1], a), { ok: true, files_pyramid: true, candidate_ids: [c1, c2] }));
  check('M21 reject [file-nothing] is gate_not_approved', eq(m.answerMeaning(1, 'reject', ['file-nothing'], a), { ok: false, reason: 'gate_not_approved' }));
  check('M21 defer [file-nothing] is gate_not_approved', eq(m.answerMeaning(1, 'defer', ['file-nothing'], a), { ok: false, reason: 'gate_not_approved' }));
  check('M21 approve [cand-1, file-nothing] is gate_mixed_answer', eq(m.answerMeaning(1, 'approve', [c1, 'file-nothing'], a), { ok: false, reason: 'gate_mixed_answer' }));
  check('M21 approve [pyramid-only, file-nothing] is gate_mixed_answer', eq(m.answerMeaning(1, 'approve', ['pyramid-only', 'file-nothing'], a), { ok: false, reason: 'gate_mixed_answer' }));
}

// M22 card 2 answers
{
  const r = r3();
  const a = m.buildCard(r, 2, 1).args;
  const c3 = m.candidates(r)[2].option_id;
  const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  check('M22 approve [cand-3]', eq(m.answerMeaning(2, 'approve', [c3], a), { ok: true, files_pyramid: false, candidate_ids: [c3] }));
  check('M22 reject [skip-these]', eq(m.answerMeaning(2, 'reject', ['skip-these'], a), { ok: true, files_pyramid: false, candidate_ids: [] }));
  check('M22 defer [skip-these]', eq(m.answerMeaning(2, 'defer', ['skip-these'], a), { ok: true, files_pyramid: false, candidate_ids: [] }));
  check('M22 approve [cand-3, skip-these] is gate_mixed_answer', eq(m.answerMeaning(2, 'approve', [c3, 'skip-these'], a), { ok: false, reason: 'gate_mixed_answer' }));
}

// M23
{
  const r = r3();
  const a1 = m.buildCard(r, 1, 1).args;
  const a2 = m.buildCard(r, 2, 1).args;
  const c3 = m.candidates(r)[2].option_id;
  check('M23 an id that is not an option of card 1 is gate_mismatch', m.answerMeaning(1, 'approve', [c3], a1).reason === 'gate_mismatch');
  check('M23 skip-these on card 1 is gate_mismatch', m.answerMeaning(1, 'reject', ['skip-these'], a1).reason === 'gate_mismatch');
  check('M23 pyramid-only on card 2 is gate_mismatch', m.answerMeaning(2, 'approve', ['pyramid-only'], a2).reason === 'gate_mismatch');
  check('M23 a card number that differs from the gate id is gate_mismatch', m.answerMeaning(2, 'approve', [c3], a1).reason === 'gate_mismatch');
  check('M23 an empty choice is gate_mismatch', m.answerMeaning(1, 'approve', [], a1).reason === 'gate_mismatch');
}

// ---------------------------------------------------------------- Task 3: T20 (render half)

const FM_KEYS = ['type', 'methodology', 'mode', 'status', 'created', 'record_sha256', 'isolation', 'mece_cycles',
  'pyramid_cycles', 'evidence_basis', 'method_source', 'theo_recipe', 'owner_text_sha256'];
function frontmatterOf(text) {
  const mt = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!mt) return null;
  return mt[1].split('\n').map((line) => {
    const i = line.indexOf(':');
    return [line.slice(0, i), line.slice(i + 1).trim()];
  });
}
const unq = (v) => v.replace(/^"(.*)"$/, '$1');
const sameContext = () => {
  const r = r3();
  r.transparency.isolation = 'same-context';
  r.transparency.isolation_reason = 'the agent dispatch was not available in this session';
  return r;
};

// M24
{
  const r = r3();
  const t = m.renderArtifact(r, { frontmatter: true });
  check('M24 starts with ---', typeof t === 'string' && t.startsWith('---\n'));
  const fm = frontmatterOf(t) || [];
  check('M24 frontmatter keys in order', JSON.stringify(fm.map((x) => x[0])) === JSON.stringify(FM_KEYS), fm.map((x) => x[0]));
  const v = Object.fromEntries(fm.map(([k, x]) => [k, unq(x)]));
  check('M24 fixed values', v.type === 'opportunity-pyramid' && v.methodology === 'structure-argument' && v.mode === 'opportunity'
    && v.status === 'hypothesis' && v.method_source === 'method-text', v);
  check('M24 created and record_sha256', v.created === '2026-12-11' && v.record_sha256 === m.recordSha256(r) && /^[0-9a-f]{64}$/.test(v.record_sha256));
  check('M24 isolation and cycles', v.isolation === 'agent' && v.mece_cycles === '1' && v.pyramid_cycles === '1', v);
  check('M24 theo_recipe and owner_text_sha256', v.theo_recipe === m.THEO_RECIPE && v.owner_text_sha256 === m.OWNER_TEXT_SHA256, v);
  check('M24 theo_recipe is quoted (colon, parenthesis or at sign)', fm.find((x) => x[0] === 'theo_recipe')[1].startsWith('"'));
  check('M24 no artifact_id key and no date key', !/^artifact_id:/m.test(t) && !/^date:/m.test(t));
}

// M25
{
  const t3 = m.renderArtifact(r3(), { frontmatter: true });
  check('M25 evidence_basis reasoning+room for record-3', /^evidence_basis: reasoning\+room$/m.test(t3));
  const r = r3(); r.pyramid.l3[0].points[0].tag = 'reasoning'; r.pyramid.l3[0].points[0].text = 'The absence log lists Monday gaps';
  const t = m.renderArtifact(r, { frontmatter: true });
  check('M25 evidence_basis reasoning when every tag is reasoning', /^evidence_basis: reasoning$/m.test(t));
}

// M26
{
  const r = r3();
  const t = m.renderArtifact(r, { frontmatter: true });
  const first = t.split('\n').find((line) => line.startsWith('# '));
  check('M26 the first # line is identity(record).h1', first === m.identity(r).h1, first);
  const re = /^# (.+)$/m.exec(t);
  check('M26 artifact-id title extraction reads the topic line', !!re && re[1].trim() === 'Opportunity pyramid: ' + r.topic);
}

// M27 body order and contents
{
  const r = r3();
  const t = m.renderArtifact(r, { frontmatter: true });
  const heads = ['## Summary', '## Phase 0', '## Phase 1', '## Phase 2', '## Phase 3', '## Phase 4',
    '## Opportunity framing', '## Reasoning transparency', '## Quality checklist', '## Method'];
  const pos = heads.map((h) => t.indexOf('\n' + h));
  check('M27 sections in owner order', pos.every((p) => p > 0) && pos.every((p, i) => i === 0 || p > pos[i - 1]), pos);
  const section = (h) => { const a = t.indexOf('\n' + h); const b = t.indexOf('\n## ', a + 1); return t.slice(a, b === -1 ? t.length : b); };
  const p2 = section('## Phase 2');
  check('M27 Phase 2 holds situation, complication, question and the two rejected questions',
    p2.includes(r.scqa.situation) && p2.includes(r.scqa.complication.complication.split('\n\n')[0]) && p2.includes(r.scqa.question)
    && r.scqa.rejected_questions.every((q) => p2.includes(q.text)));
  check('M27 no answer section', !/^#+ .*answer/im.test(t));
  const p3 = section('## Phase 3');
  check('M27 Phase 3 holds the categories, validation, cycles, the Phase 0 comparison and the alternatives',
    r.mece.categories.every((c) => p3.includes(c.name) && p3.includes(c.scope)) && p3.includes(r.mece.phase0_comparison)
    && p3.includes(r.mece.alternatives[0].framework) && /cycles?:? *1/i.test(p3) && /mutually exclusive/i.test(p3));
  const p4 = section('## Phase 4');
  const lines4 = p4.split('\n');
  const l1Line = lines4.findIndex((x) => x.includes(r.pyramid.l1.text));
  check('M27 Phase 4 holds L1 as the top list item', l1Line > 0 && /^- /.test(lines4[l1Line]));
  check('M27 Phase 4 holds each L2 with insight and implication, nested', r.pyramid.l2.every((x) => {
    const i = lines4.findIndex((line) => line.includes(x.insight));
    return i > l1Line && /^ {2,}- /.test(lines4[i]) && p4.includes(x.implication);
  }));
  check('M27 Phase 4 holds each L3 point with its tag in brackets and its suggests line, nested deeper', r.pyramid.l3.every((g) => g.points.every((pt) => {
    const i = lines4.findIndex((line) => line.includes(pt.text));
    return i > 0 && /^ {4,}- /.test(lines4[i]) && lines4[i].includes('[' + pt.tag + ']') && p4.includes(pt.suggests);
  })));
  const of = section('## Opportunity framing');
  check('M27 Opportunity framing holds ERRC and the characterization', ['eliminate', 'reduce', 'raise', 'create'].every((k) => of.includes(r.errc[k]))
    && of.includes(r.characterization.type) && of.includes(r.characterization.value) && of.includes(r.characterization.position));
  const p0 = section('## Phase 0');
  const p1 = section('## Phase 1');
  check('M27 Phase 0 and Phase 1 hold their record fields', p0.includes(r.phase0.explicit_request) && p0.includes(r.phase0.candidate_frameworks[1].name)
    && p1.includes(r.phase1.assumptions[0].text) && p1.includes(r.phase1.synthesis.question_direction) && p1.includes(r.phase1.stakeholders.hidden[0].name));
  const rt = section('## Reasoning transparency');
  check('M27 Reasoning transparency holds decisions, assumptions and limits', rt.includes(r.transparency.decisions[0])
    && rt.includes(r.transparency.assumptions[0]) && rt.includes(r.transparency.limits[0]));
  const sm = section('## Summary');
  check('M27 Summary holds L1, why it transforms, the question and the hypothesis line', sm.includes(r.pyramid.l1.text)
    && sm.includes(r.pyramid.l1.transforms_because) && sm.includes(r.scqa.question)
    && sm.includes('Every line is a hypothesis. The pyramid shows possibilities; it chooses no action.'));
  const qc = section('## Quality checklist');
  check('M27 Quality checklist records the model verdicts and cycle counts', /vertical: pass/i.test(qc) && /scqa alignment: pass/i.test(qc) && /cycles: 1/i.test(qc));
}

// M28 method line and isolation label
{
  const t = m.renderArtifact(r3(), { frontmatter: true });
  check('M28 METHOD_LINE exactly once', t.split(m.METHOD_LINE).length === 2);
  const method = t.slice(t.indexOf('\n## Method'));
  check('M28 Method names the owner text sha256 and THEO_RECIPE', method.includes(m.METHOD_LINE) && method.includes(m.OWNER_TEXT_SHA256)
    && method.includes(m.THEO_RECIPE) && method.includes('read at authoring time; no Theo call at run time'));
  check('M28 agent isolation line', t.includes('The Complication and the categories were reasoned by a separate fresh-context reader of the same model.'));
  const s = m.renderArtifact(sameContext(), { frontmatter: true });
  const line = 'The Complication and the categories were reasoned in this conversation, not by a separate fresh reader.';
  check('M28 same-context isolation line followed by the reason', s.includes(line)
    && s.indexOf('the agent dispatch was not available in this session') > s.indexOf(line));
  check('M28 same-context frontmatter isolation', /^isolation: same-context$/m.test(s));
  check('M28 the word independent does not appear', !/independent/i.test(t) && !/independent/i.test(s));
}

// M29 house style of the rendered text
for (const [label, rec] of [['record-3', r3()], ['record-2', r2()], ['same-context', sameContext()]]) {
  const t = m.renderArtifact(rec, { frontmatter: true }).toLowerCase();
  check('M29 ' + label + ': no lexicon phrase', m.NO_ANSWER_LEXICON.every((p) => !t.includes(p)), m.NO_ANSWER_LEXICON.filter((p) => t.includes(p)));
  check('M29 ' + label + ': no em dash, en dash, box drawing or emoji', !/[\u2013\u2014\u2500-\u257F]|\p{Extended_Pictographic}/u.test(t));
}

// M30 the show form
{
  const r = r3();
  const full = m.renderArtifact(r, { frontmatter: true });
  const body = m.renderArtifact(r, { frontmatter: false });
  check('M30 without frontmatter starts with the H1', body.startsWith(m.identity(r).h1 + '\n'));
  check('M30 the body is the same text without the frontmatter block', full.endsWith(body) && /^---\n[\s\S]*?\n---\n\n?$/.test(full.slice(0, full.length - body.length)));
  check('M30 the body holds no frontmatter key line', !/^record_sha256:/m.test(body));
}

// M31 (plan 408-10) the rendered pyramid shows both worksheets in full (owner ruling 2026-12-11)
{
  const r = r3();
  const t = m.renderArtifact(r, { frontmatter: true });
  const ci = t.indexOf('Complication worksheet:');
  const si = t.indexOf('### Structure worksheet');
  check('M31 the complication worksheet heading appears once', ci !== -1 && t.split('Complication worksheet:').length === 2);
  check('M31 the structure worksheet heading appears once', si !== -1 && t.split('### Structure worksheet').length === 2);
  check('M31 the render holds no "Reasoning steps" heading', !/Reasoning steps/.test(t));
  const ws = r.scqa.complication.worksheet;
  const cRows = ['obvious', 'opposite', 'unquestioned_assumption', 'contrarian', 'hidden_tension', 'opportunity_signal', 'synthesis'];
  check('M31 every complication row is shown after its heading', cRows.every((k) => t.indexOf(ws[k]) > ci), cRows.filter((k) => !(t.indexOf(ws[k]) > ci)));
  const mw = r.mece.worksheet;
  const mRows = ['first_principles', 'framework_application', 'exhaustiveness', 'exclusivity', 'abstraction', 'refinement', 'alternative', 'final'];
  check('M31 every structure row is shown after its heading', mRows.every((k) => t.indexOf(mw[k], si) > si), mRows.filter((k) => !(t.indexOf(mw[k], si) > si)));
}

// ---------------------------------------------------------------- end
console.log('passed=' + passed + ' failed=' + failed);
process.exit(failed === 0 ? 0 : 1);
