'use strict';
/**
 * tests/test-261220-nbd-none-by-design.cjs (quick 261220-nbd).
 *
 * Theo 0.28 contract (Theo ca96fed1, quick 261220-iq6): an action job sent first (build, file-meeting, navigate,
 * temporal-correction) gets candidate_source none_by_design, an empty chain and a no_method block with the room
 * commands to use; a job with nothing admitted gets job_gap. Before this task the plugin read the empty chain as
 * note 'unknown_problem_type' and dropped both blocks, so Larry said nothing useful for those jobs.
 *
 * N1-N4 the narrowing helpers keep closed values only. N5-N7 the suggest_next chain offer. N8-N9 the brain_ask
 * next_gate (the shared copy helper and buildNextGate). No em dash and no en dash (house rule).
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');

const ROOT = path.resolve(__dirname, '..');
const KEYS = path.join(ROOT, 'lib', 'core', 'theo-additive-keys.cjs');
const BRAIN = path.join(ROOT, 'lib', 'core', 'brain-client.cjs');
const CHAIN = path.join(ROOT, 'lib', 'brain', 'chain-recommender.cjs');
const ENVELOPE = path.join(ROOT, 'lib', 'core', 'directive-envelope.cjs');
const keys = require(KEYS);

// The live Theo answer recorded by quick 261220-iq6 (261220-iq6-SMOKE.json), file-meeting arm.
const NO_METHOD = {
  job_id: 'file-meeting', reason: 'housekeeping_action',
  actions: [
    { command: '/mos:file-meeting', mapped_by: 'command-registry@2.0.0-beta.118' },
    { command: '/mos:reanalyze', mapped_by: 'command-registry@2.0.0-beta.118' },
    { command: '/mos:speakers', mapped_by: 'command-registry@2.0.0-beta.118' },
  ],
};
const NBD_ANSWER = { problem_type: 'IllDefined', candidate_source: 'none_by_design', job_id: 'file-meeting', chain: [], job_rows: [], no_method: NO_METHOD, grounded: true };

test('N1 narrowNoMethod keeps the Theo block and its commands', () => {
  assert.deepEqual(keys.narrowNoMethod(NO_METHOD), NO_METHOD);
});

test('N2 narrowNoMethod drops a command that is not a /mos: command and refuses an unknown reason or job', () => {
  const dirty = Object.assign({}, NO_METHOD, { actions: [{ command: 'rm -rf /' }, { command: '/mos:file-meeting', mapped_by: '<script>' }, { command: '/mos:file-meeting' }], extra: 'x' });
  assert.deepEqual(keys.narrowNoMethod(dirty), { job_id: 'file-meeting', reason: 'housekeeping_action', actions: [{ command: '/mos:file-meeting' }] });
  assert.equal(keys.narrowNoMethod(Object.assign({}, NO_METHOD, { reason: 'anything' })), null);
  assert.equal(keys.narrowNoMethod(Object.assign({}, NO_METHOD, { job_id: 'made-up-job' })), null);
  assert.equal(keys.narrowNoMethod('text'), null);
});

test('N3 narrowJobGap keeps the closed reasons only', () => {
  assert.deepEqual(keys.narrowJobGap({ job_id: 'model-finances', reason: 'no_admitted_row', more: 1 }), { job_id: 'model-finances', reason: 'no_admitted_row' });
  assert.deepEqual(keys.narrowJobGap({ job_id: 'model-finances', reason: 'no_command_mapped' }), { job_id: 'model-finances', reason: 'no_command_mapped' });
  assert.equal(keys.narrowJobGap({ job_id: 'model-finances', reason: 'other' }), null);
  assert.equal(keys.narrowJobGap(null), null);
});

test('N4 the words name the commands, and say plainly when none is mapped', () => {
  assert.equal(keys.noMethodWords(NO_METHOD), 'This job needs no method, by design; the next step is a room command: /mos:file-meeting, /mos:reanalyze, /mos:speakers.');
  assert.equal(keys.noMethodWords({ job_id: 'build', reason: 'room_setup_action', actions: [] }), 'This job needs no method, by design, and no room command is mapped to it yet.');
  assert.equal(keys.JOB_GAP_LINE, 'Theo has no method it can stand behind for this job yet.');
});

function chainWith(answer) {
  delete require.cache[CHAIN];
  delete require.cache[BRAIN];
  const brain = require(BRAIN);
  brain.isAvailable = () => true;
  brain.recommendChain = async () => answer;
  const cr = require(CHAIN);
  return cr;
}
const REACH = { companions: ['brain_framework_chain:Ill-Defined Problem'] };

test('N5 a none_by_design answer is an offer with no_method and its words, never unknown_problem_type', async () => {
  const offer = await chainWith(NBD_ANSWER).chainOfferForReach(REACH, {});
  assert.equal(offer.note, 'none_by_design');
  assert.deepEqual(offer.chain, []);
  assert.deepEqual(offer.no_method, NO_METHOD);
  assert.equal(offer.no_method_words, keys.noMethodWords(NO_METHOD));
});

test('N5b an action with a gap keeps both explanations even with no steps', async () => {
  const gap = { job_id: 'file-meeting', reason: 'no_admitted_row' };
  const offer = await chainWith({ ...NBD_ANSWER, job_gap: gap }).chainOfferForReach(REACH, {});
  assert.equal(offer.note, 'none_by_design');
  assert.deepEqual(offer.no_method, NO_METHOD);
  assert.deepEqual(offer.job_gap, gap);
  assert.equal(offer.job_gap_words, keys.JOB_GAP_LINE);
  assert.equal(offer.no_method_words, keys.noMethodWords(NO_METHOD));
});

test('N6 a job_gap rides on an empty answer and on a normal chain', async () => {
  const gap = { job_id: 'model-finances', reason: 'no_admitted_row' };
  const empty = await chainWith({ problem_type: 'WellDefined', candidate_source: 'job', chain: [], job_gap: gap }).chainOfferForReach(REACH, {});
  assert.equal(empty.note, 'unknown_problem_type');
  assert.deepEqual(empty.job_gap, gap);
  assert.equal(empty.job_gap_words, keys.JOB_GAP_LINE);
  const full = await chainWith({ problem_type: 'IllDefined', grounded: true, chain: [{ step: 1, framework: 'Jobs to Be Done (JTBD)' }], job_gap: gap }).chainOfferForReach(REACH, {});
  assert.equal(full.grounded, true);
  assert.deepEqual(full.job_gap, gap);
});

test('N7 an answer without the 0.28 keys gives the same offer as before', async () => {
  const offer = await chainWith({ problem_type: 'IllDefined', chain: [] }).chainOfferForReach(REACH, {});
  assert.deepEqual(offer, { problem_type: 'Ill-Defined Problem', chain: [], grounded: false, unmapped_count: 0, note: 'unknown_problem_type' });
});

test('N8 wrapDirective (buildNextGate) keeps none_by_design, no_method and job_gap, narrowed', () => {
  delete require.cache[ENVELOPE];
  const env = require(ENVELOPE);
  const gate = (r) => env.wrapDirective(r, {}).next_gate;
  const ng = gate({ next_gate: { sub_shape: 'F.1', options: [], candidate_source: 'none_by_design', job_id: 'file-meeting', no_method: Object.assign({ junk: 1 }, NO_METHOD), job_gap: { job_id: 'file-meeting', reason: 'bad' } } });
  assert.equal(ng.candidate_source, 'none_by_design');
  assert.deepEqual(ng.no_method, NO_METHOD);
  assert.equal(ng.no_method_words, keys.noMethodWords(NO_METHOD));
  assert.equal('job_gap' in ng, false);
  assert.deepEqual(gate({ next_gate: { sub_shape: 'F.1', options: [] } }), { sub_shape: 'F.1', options: [] });
});

test('N9 the brain_ask copy helper copies the same keys onto next_gate', () => {
  delete require.cache[BRAIN];
  const brain = require(BRAIN);
  const out = brain._copyCandidateKeysForTest(NBD_ANSWER, { sub_shape: 'F.1', options: [] });
  assert.equal(out.candidate_source, 'none_by_design');
  assert.equal(out.job_id, 'file-meeting');
  assert.deepEqual(out.no_method, NO_METHOD);
  assert.equal(out.no_method_words, keys.noMethodWords(NO_METHOD));
  assert.deepEqual(brain._copyCandidateKeysForTest({ candidate_source: 'other' }, {}), {});
});

test('N10 no em dash and no en dash in this file', () => {
  const src = require('node:fs').readFileSync(__filename, 'utf8');
  assert.equal(/[\u2013\u2014]/.test(src), false);
});
