'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Plan 386-25 (E-TYPED): allow arms for the typed Theo read tools.
 * Debug session: part8-egress-guard-blocks-pws-brain-mcp-unconditionally.
 *
 * Calls classify() directly with roomDir null. Synthetic strings and canonical
 * framework handles only. The fake credential is built at run time. No network.
 */

const g = require('../lib/core/part8-egress-guard.cjs');

const PREFIXES = [
  'mcp__plugin_mos_mindrian-brain__',
  'mcp__pws-brain-mcp__',
  'mcp__theo__',
];

let failed = 0;
function ok(label, cond, detail) {
  if (cond) {
    console.log('ok - ' + label);
  } else {
    failed += 1;
    console.log('FAIL - ' + label + (detail ? ' (' + detail + ')' : ''));
  }
}
function v(payload, tool, prefix) {
  return g.classify(payload, { toolName: (prefix || PREFIXES[0]) + tool, roomDir: null });
}
function allowAll(label, payload, tool) {
  const bad = [];
  PREFIXES.forEach(function (p) {
    const r = v(payload, tool, p);
    if (r.verdict !== 'allow') bad.push(p + ':' + r.verdict + '/' + r.class);
  });
  ok(label, bad.length === 0, bad.join(' '));
}

const H1 = 'Six Thinking Hats';
const H2 = 'Ansoff Matrix';
ok('setup: canonical phrases loaded', g.CANONICAL_PHRASES.indexOf(H1.toLowerCase()) !== -1
  && g.CANONICAL_PHRASES.indexOf(H2.toLowerCase()) !== -1);

// Allow arms (RED today: each is ambiguous).
allowAll('TA1 normalize_framework_name {raw}', { raw: H1 }, 'normalize_framework_name');
allowAll('TA2 discover_structure {framework_name}', { framework_name: H1 }, 'discover_structure');
allowAll('TA3 orchestration_readiness {framework_name}', { framework_name: H1 }, 'orchestration_readiness');
allowAll('TA4 feeds_into_chains {seeds, max_hops}', { seeds: [H1, H2], max_hops: 2 }, 'feeds_into_chains');
allowAll('TA5 framework_concepts {framework}', { framework: H1 }, 'framework_concepts');
allowAll('TA6 search {query, topK}', { query: 'swot analysis', topK: 5 }, 'search');
allowAll('TA7 classify_problem_type {statement}', { statement: 'swot analysis' }, 'classify_problem_type');
allowAll('TA8 brain_ask {op, params}',
  { op: 'framework_chain_slice', params: { seeds: [H1, H2], max_hops: 2, limit: 10 } }, 'brain_ask');

// Pin that passes today.
allowAll('TA9 theo_health {}', {}, 'theo_health');

// TA10 parity: a typed free-text tool is decided exactly as brain_ask decides the same string.
const sprout = 'Ilvane Trosk disruption Acme Robotics March runway benchmarks';
const edge = 'my startup lost its first customers last quarter';
const body = 'Ilvane Trosk wrote the first draft of the plan. The second paragraph covers the market size. The third paragraph covers the pricing tiers.';
const parityBad = [];
[['sprout', sprout], ['edge', edge], ['body', body]].forEach(function (pair) {
  const a = v({ question: pair[1] }, 'brain_ask');
  const b = v({ query: pair[1], topK: 5 }, 'search');
  if (a.verdict !== b.verdict || a.class !== b.class) {
    parityBad.push(pair[0] + ': brain_ask=' + a.verdict + '/' + a.class + ' search=' + b.verdict + '/' + b.class);
  }
});
ok('TA10 search decides a sprout, an edge and a body as brain_ask does', parityBad.length === 0, parityBad.join('; '));

// Negative pins.
(function () {
  const r = v({ framework_name: 'Ilvane Trosk disruption plan for my startup' }, 'discover_structure');
  ok('TB1 a handle tool with a sentence and a name is not allow', r.verdict !== 'allow', r.verdict + '/' + r.class);
})();
(function () {
  const r = v({ raw: H1, note: 'extra' }, 'normalize_framework_name');
  ok('TB2 an extra key stays ambiguous', r.verdict === 'ambiguous', r.verdict + '/' + r.class);
})();
(function () {
  const r = v({ framework_name: 'someone' + '@' + 'example.test' }, 'discover_structure');
  ok('TB3 an email address is block content_set', r.verdict === 'block' && r.class === 'content_set', r.verdict + '/' + r.class);
})();
(function () {
  const r = v({ query: body, topK: 5 }, 'search');
  // Plan 386-33: the class of a body refusal is sprouts_required now (verdict unchanged).
  ok('TB4 search with a clear body is block sprouts_required', r.verdict === 'block' && r.class === 'sprouts_required', r.verdict + '/' + r.class);
})();
(function () {
  const r = v({ query: edge, topK: 5 }, 'search');
  // Plan 386-33: the class of an edge refusal is sprouts_required now (verdict unchanged).
  ok('TB5 search with a first-person edge is block sprouts_required', r.verdict === 'block' && r.class === 'sprouts_required', r.verdict + '/' + r.class);
})();
(function () {
  const r = v({ from: 'Disruption', to: 'Innovation' }, 'find_connections');
  ok('TB6 find_connections arm unchanged', r.verdict === 'allow' && r.class === 'known_tool_shape', r.verdict + '/' + r.class);
})();
(function () {
  // Fake credential built at run time: prefix plus 40 upper-case letters.
  const fake = 's' + 'k' + '-' + 'QWERTYUIOPASDFGHJKLZXCVBNMQWERTYUIOPASD'.slice(0, 40);
  const a = v({ query: fake, topK: 5 }, 'search');
  const b = v({ statement: fake }, 'classify_problem_type');
  ok('TB7 a credential-shaped token on search and classify_problem_type is block',
    a.verdict === 'block' && b.verdict === 'block', 'search=' + a.verdict + ' classify=' + b.verdict);
})();

// ---------------------------------------------------------------------------
// Phase 409 P2 (Theo readers, design Section 18): the method reader rows and
// the theo-context toolbox rows. Enums come from data/theo-method-pin.json.
// ---------------------------------------------------------------------------
const pin = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'data', 'theo-method-pin.json'), 'utf8'));
const RID = pin.recipes[0].recipe_id;
const JOB = pin.user_job_ids[0];
const BIAS = pin.bias_ids[0];
function typed(label, payload, tool) {
  const bad = [];
  PREFIXES.concat(['mcp__theo-context__']).forEach(function (p) {
    const r = v(payload, tool, p);
    if (r.verdict !== 'allow' || r.class !== 'typed_read_shape') bad.push(p + ':' + r.verdict + '/' + r.class);
  });
  ok(label, bad.length === 0, bad.join(' '));
}
function declines(label, payload, tool) {
  const r = v(payload, tool, 'mcp__theo__');
  ok(label, r.class !== 'typed_read_shape', r.verdict + '/' + r.class);
}

ok('TR0 TYPED_READ_TOOLS has 16 rows (7 before Phase 409 P2, 8 added, nest_contract added by Phase 412 D-02)', Object.keys(g.TYPED_READ_TOOLS).length === 16,
  String(Object.keys(g.TYPED_READ_TOOLS).length));
['method_recipe', 'method_biases', 'method_claims', 'vocabulary_snapshot', 'theo_find_job', 'theo_method_step', 'theo_explain_method', 'theo_search_sources']
  .forEach(function (n) {
    const row = g.TYPED_READ_TOOLS[n];
    ok('TR0 ' + n + ' row carries genericFallback (CTO-1)', !!row && row.genericFallback === true);
  });

typed('TR1 method_recipe {recipe_id}', { recipe_id: RID }, 'method_recipe');
typed('TR1 method_recipe {framework}', { framework: H1 }, 'method_recipe');
typed('TR2 method_biases {framework}', { framework: H1 }, 'method_biases');
typed('TR3 method_claims {method}', { method: H1 }, 'method_claims');
typed('TR3 method_claims {method, limit 200, claim_type anatomy}', { method: H1, limit: 200, claim_type: 'anatomy' }, 'method_claims');
typed('TR4 vocabulary_snapshot {sections}', { sections: false }, 'vocabulary_snapshot');
typed('TR5 theo_find_job {job_tags}', { job_tags: [JOB] }, 'theo_find_job');
typed('TR5 theo_find_job {job_tags 3, problem_type, suspected_biases 5}',
  { job_tags: pin.user_job_ids.slice(0, 3), problem_type: 'Wicked', suspected_biases: pin.bias_ids.slice(0, 5) }, 'theo_find_job');
typed('TR5 theo_find_job {suspected_biases []}', { job_tags: [JOB], suspected_biases: [] }, 'theo_find_job');
typed('TR6 theo_method_step view by recipe', { action: 'view', recipe_id: RID, step_id: RID + '@v1#01', definition_version: 'recipe:' + RID + '@v1' }, 'theo_method_step');
typed('TR6 theo_method_step view by method without optional ids',
  { action: 'view', method: H1, problem_type: 'IllDefined' }, 'theo_method_step');
declines('TR6 a process step needs proof for the selected method',
  { action: 'view', method: H1, step_id: 'phase42::framework::six-thinking-hats::step-one' }, 'theo_method_step');
declines('TR6 a different recipe version is unverified',
  { action: 'view', recipe_id: RID, definition_version: 'recipe:' + RID + '@v2' }, 'theo_method_step');
declines('TR6 a position outside the pinned step list is unverified',
  { action: 'view', recipe_id: RID, step_id: RID + '@v1#99' }, 'theo_method_step');
declines('TR6 a step from a different recipe is unverified',
  { action: 'view', recipe_id: RID, step_id: 'file-a-source@v1#01' }, 'theo_method_step');
typed('TR6 theo_method_step report_complete',
  { action: 'report_complete', recipe_id: RID, step_id: RID + '@v1#02', declared_field_ids: ['expected_output', 'ask_answer'], skip_reason: 'person_declined' },
  'theo_method_step');
typed('TR7 theo_explain_method {method}', { method: H1 }, 'theo_explain_method');
ok('TR8 theo_search_sources {query} is decided by theoVerdict (no typed allow class)',
  v({ query: 'pyramid principle' }, 'theo_search_sources', 'mcp__theo-context__').verdict === 'allow');

declines('TD1 an extra key declines', { framework: H1, note: 'x' }, 'method_biases');
declines('TD2 both keys of the exactlyOne pair decline (method_recipe)', { recipe_id: RID, framework: H1 }, 'method_recipe');
declines('TD2 both keys of the exactlyOne pair decline (theo_method_step)', { action: 'view', recipe_id: RID, method: H1 }, 'theo_method_step');
declines('TD2 neither key of the exactlyOne pair declines', { action: 'view' }, 'theo_method_step');
declines('TD3 a recipe id outside the pin declines', { recipe_id: 'not-a-recipe' }, 'method_recipe');
declines('TD3 a claim_type outside the enum declines', { method: H1, claim_type: 'FEEDS_INTO' }, 'method_claims');
declines('TD3 an action outside the enum declines', { action: 'delete', recipe_id: RID }, 'theo_method_step');
{
  const local = ['sample', 'room', 'label'];
  const toolName = 'mcp__theo__theo_method_step';
  const lexicon = [{ kind: 'slug', tokens: local, needle: ' ' + local.join(' ') + ' ' }];
  for (const field of ['step_id', 'definition_version']) {
    const value = field === 'step_id'
      ? 'phase42::framework::six-thinking-hats::' + local.join('-')
      : 'method:' + local.join('-') + '@0000000000000000';
    const r = g.classify({ action: 'view', method: H1, [field]: value }, { toolName, lexicon });
    ok('TR6 the room scan checks an unverified ' + field, r.verdict === 'block' && r.class === 'room_content', r.verdict + '/' + r.class);
  }
  const words = ['swot', 'analysis'];
  const r = g.classify({ action: 'view', method: H1, step_id: words.join(' ') }, {
    toolName,
    lexicon: [{ kind: 'slug', tokens: words, needle: ' ' + words.join(' ') + ' ' }],
  });
  ok('TR6 an invalid id still reaches the room scan when its words are known methodology', r.class === 'room_content', r.verdict + '/' + r.class);
}
declines('TD3 a bias id outside the pin declines', { job_tags: [JOB], suspected_biases: ['bias:human:invented'] }, 'theo_find_job');
declines('TD3 a free-text step_id declines', { action: 'view', recipe_id: RID, step_id: 'my startup step' }, 'theo_method_step');
declines('TD3 a non-boolean sections declines', { sections: 'yes' }, 'vocabulary_snapshot');
declines('TD4 limit 201 declines', { method: H1, limit: 201 }, 'method_claims');
declines('TD5 an unknown job tag declines', { job_tags: ['acme-robotics-launch'] }, 'theo_find_job');
declines('TD5 four job tags decline', { job_tags: pin.user_job_ids.slice(0, 4) }, 'theo_find_job');
declines('TD5 a repeated job tag declines', { job_tags: [JOB, JOB] }, 'theo_find_job');
declines('TD6 a sentence in a handle field declines', { method: 'Ilvane Trosk disruption plan for my startup' }, 'theo_explain_method');

// CTO-1: a declined proof goes to the generic content arm, as before the row.
(function () {
  const a = v({ method: H1, claim_type: 'FEEDS_INTO' }, 'method_claims', 'mcp__theo__');
  const b = v({ method: H1, limit: 150 }, 'method_claims', 'mcp__theo__');
  ok('TG1 method_claims claim_type FEEDS_INTO still allows (generic arm)', a.verdict === 'allow' && a.class === 'generic_question', a.verdict + '/' + a.class);
  ok('TG1 method_claims limit 150 allows (typed)', b.verdict === 'allow' && b.class === 'typed_read_shape', b.verdict + '/' + b.class);
  const c = v({ method: H1 }, 'theo_search_sources', 'mcp__theo-context__');
  ok('TG2 theo_search_sources {method} still allows (generic arm)', c.verdict === 'allow', c.verdict + '/' + c.class);
  const d = v({ method: 'Ilvane Trosk disruption plan for my startup' }, 'theo_explain_method', 'mcp__theo-context__');
  ok('TG3 a declined handle with a name is not allow (generic arm decides)', d.verdict !== 'allow', d.verdict + '/' + d.class);
})();

// theo_search_sources.query gets the content scan: parity with brain_ask.
(function () {
  const bad = [];
  [['sprout', sprout], ['edge', edge], ['body', body]].forEach(function (pair) {
    const a = v({ question: pair[1] }, 'brain_ask');
    const b = v({ query: pair[1] }, 'theo_search_sources', 'mcp__theo-context__');
    if (a.verdict !== b.verdict || a.class !== b.class) bad.push(pair[0] + ': brain_ask=' + a.verdict + '/' + a.class + ' sources=' + b.verdict + '/' + b.class);
  });
  ok('TS1 theo_search_sources decides a sprout, an edge and a body as brain_ask does', bad.length === 0, bad.join('; '));
  const fake = 's' + 'k' + '-' + 'QWERTYUIOPASDFGHJKLZXCVBNMQWERTYUIOPASD'.slice(0, 40);
  const r = v({ query: fake }, 'theo_search_sources', 'mcp__theo-context__');
  ok('TS2 a credential-shaped token on theo_search_sources is block', r.verdict === 'block', r.verdict + '/' + r.class);
})();

// An unreadable pin: empty enums, the typed proof declines, the generic arm decides.
(function () {
  g._resetMethodPinForTest(require('node:path').join(__dirname, 'fixtures', 'no-such-theo-method-pin.json'));
  const a = v({ recipe_id: RID }, 'method_recipe', 'mcp__theo__');
  const b = v({ job_tags: [JOB] }, 'theo_find_job', 'mcp__theo-context__');
  const c = v({ framework: H1 }, 'method_recipe', 'mcp__theo__');
  g._resetMethodPinForTest();
  ok('TP1 unreadable pin: a pinned recipe id is not typed', a.class !== 'typed_read_shape', a.verdict + '/' + a.class);
  ok('TP1 unreadable pin: a pinned job tag is not typed', b.class !== 'typed_read_shape', b.verdict + '/' + b.class);
  ok('TP1 unreadable pin: a handle-only shape is still typed', c.class === 'typed_read_shape', c.verdict + '/' + c.class);
  const d = v({ recipe_id: RID }, 'method_recipe', 'mcp__theo__');
  ok('TP2 the reset seam restores the pin', d.class === 'typed_read_shape', d.verdict + '/' + d.class);
})();

if (failed) {
  console.log('FAILED: ' + failed);
  process.exit(1);
}
console.log('ALL PASS');
