#!/usr/bin/env node
'use strict';
/*
 * Phase 407 plan 12 (DA407-15, owner addition 2026-12-11): Theo sync.
 *
 * WHY THIS TEST EXISTS. Theo sends additive answer keys (per-step watchers, the Phase 53 source tier keys
 * provenance_tier, tier_n_chunks, tier_n_sources, and the chain key chain_tier). Before this plan the plugin
 * rebuilt each option with a fixed key set and dropped them. This test proves that the plugin carries the NAMED
 * keys to every read site (Larry's envelope, the suggest_next chain offer, the theo-ask result, the side panel
 * Theo face), says the tier in plain words that are never stronger than the weakest step, keeps an old-build
 * answer byte for byte as before, carries no unnamed key, and sends nothing new to Theo (Canon Part 8).
 *
 * Legs:
 *   S1 the key tables          S2 pickNamedKeys             S3 tierWords                 S4 chainTierWords
 *   S5 old build unchanged     S6 watchers                  S7 Phase 53 announced        S8 partial, conflict, unknown
 *   S9 Part 8 wire             S10 chain offer              S11 theo-ask and face        S12 docs
 *   S13 recipe sidecar           S14 probe_live (a real reply from the local stdio Theo, plan 407-12 Task 4)
 *
 * Every Theo reply is an injected fixture (tests/fixtures/407/theo-chain-shapes.json). No network, no room, no
 * write outside a temp folder. `--only S1,S5` runs a subset. When this file is required, it exports the runners
 * (runCompose, runOffer, runAskAndFace) and the fixture loader, and main does not run.
 *
 * Hyphens only, no em dash or en dash.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');

// Environment before any plugin require: a temp HOME and rooms home, a closed Brain origin.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'test-407-theo-sync-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'rooms');
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ } });

const ROOT = path.resolve(__dirname, '..');
const FIXTURE = path.join(ROOT, 'tests', 'fixtures', '407', 'theo-chain-shapes.json');
const KEYS_MOD = path.join(ROOT, 'lib', 'core', 'theo-additive-keys.cjs');
const BRAIN_CLIENT = path.join(ROOT, 'lib', 'core', 'brain-client.cjs');
const CHAIN_RECOMMENDER = path.join(ROOT, 'lib', 'brain', 'chain-recommender.cjs');
const THEO_ASK = path.join(ROOT, 'lib', 'core', 'feyminto', 'theo-ask.cjs');
const THEO_FACE = path.join(ROOT, 'lib', 'core', 'feyminto', 'theo-face.cjs');
const DOC = path.join(ROOT, 'docs', 'THEO-CONSUMPTION.md');
const QUERY_PATTERNS = path.join(ROOT, 'references', 'brain', 'query-patterns.md');
const AGENT = path.join(ROOT, 'agents', 'decision-auditor.md');
const RECIPE_SIDECAR = path.join(ROOT, 'data', 'decision-audit-theo-recipe.json');

const CANARY = 'CANARY407SYNC';
const DASH_RE = new RegExp('[' + String.fromCharCode(0x2013) + String.fromCharCode(0x2014) + ']');
const FIXED_NOW = '2026-12-11T00:00:00.000Z';
const FACE_SECTION = 'problem-definition';
const H_SUGG = '## FeyMinto: what Theo suggests for this nest';
const H_LIM = '## Limitations';

// The four phrases, written here independently of the module so S3 and S7 check the module against the plan.
const PHRASE = Object.freeze({
  owner: 'straight from the PwS method',
  corpus: 'backed by PwS source passages',
  general: 'general method knowledge, not from a PwS source',
  unstated: 'source not stated',
});
const OLD_OPTION_KEYS = ['framework', 'confidence', 'commands', 'theo_rank', 'has_command'];
const OLD_OFFER_KEYS = ['problem_type', 'chain', 'grounded', 'unmapped_count', 'chain_input', 'note'];
const FIXTURE_NAMES = ['old_build', 'old_build_watchers', 'phase53', 'partial', 'conflict', 'unknown_tier'];

// ---- helpers ------------------------------------------------------------------------------------------------
function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function loadFixture() { return JSON.parse(fs.readFileSync(FIXTURE, 'utf8')); }
function reply(name) {
  const fx = loadFixture();
  if (!fx.replies || !fx.replies[name]) throw new Error('fixture reply missing: ' + name);
  return fx.replies[name];
}
function keysMod() { return require(KEYS_MOD); }
function same(a, b, msg) {
  const sa = JSON.stringify(a);
  const sb = JSON.stringify(b);
  if (sa !== sb) throw new Error(msg + ': got ' + sa + ' want ' + sb);
}
function sectionText(body, heading) {
  const parts = body.split(/^## /m).slice(1);
  for (const p of parts) {
    const nl = p.indexOf('\n');
    const h = '## ' + (nl < 0 ? p : p.slice(0, nl));
    if (h === heading) return nl < 0 ? '' : p.slice(nl + 1).replace(/^\s+|\s+$/g, '');
  }
  return null;
}

// ---- runners ------------------------------------------------------------------------------------------------
/** runCompose(name): brain-client _composeTheoAsk over the fixture reply, with recording deps. */
async function runCompose(name) {
  const fx = loadFixture();
  const r = fx.replies[name];
  const calls = { recommendChain: [], query: [] };
  const deps = {
    recommendChain: async function () { calls.recommendChain.push(Array.from(arguments)); return clone(r); },
    query: async function () { calls.query.push(clone(Array.from(arguments))); return clone(fx.query_records); },
  };
  const bc = require(BRAIN_CLIENT);
  const envelope = await bc._test._composeTheoAsk(clone(fx.ask_payload), 'q', deps, { rung: 'IllDefined' });
  return { envelope, calls, reply: r };
}

/** runOffer(name): chain-recommender chainOfferForReach with the brain-client exports patched, then restored. */
async function runOffer(name) {
  const r = reply(name);
  const bc = require(BRAIN_CLIENT);
  const cr = require(CHAIN_RECOMMENDER);
  const calls = { recommendChain: [] };
  const patched = ['isAvailable', 'recommendChain', 'normalizeFrameworkName'];
  const saved = {};
  for (const k of patched) saved[k] = Object.getOwnPropertyDescriptor(bc, k);
  const given = clone(r);
  try {
    bc.isAvailable = () => true;
    bc.recommendChain = async function () { calls.recommendChain.push(Array.from(arguments)); return given; };
    bc.normalizeFrameworkName = async () => null;
    const offer = await cr.chainOfferForReach({ companions: ['brain_framework_chain:IllDefined'] }, {});
    return { offer, calls, reply: given };
  } finally {
    for (const k of patched) {
      if (saved[k]) Object.defineProperty(bc, k, saved[k]);
      else delete bc[k];
    }
  }
}

// The face input has the shape of the input builder of tests/test-36925-theo-face.cjs, with fixed local inputs in
// place of the live capability marker and command sources: those read repo data (the command registry, the ledger
// and its release stamp) that changes on every cut, and the S5 snapshot must change only when the Theo read
// changes. The capability stub has the capability.cjs capabilityFor contract.
function capabilityStub(name, opts) {
  const kind = opts && opts.kind;
  return { known: true, cli: 'runnable', mcp: 'runnable', label: 'capability stub (' + (kind || 'unknown') + ')' };
}
const SOURCES_STUB = Object.freeze({
  contract: { names: ['diagnose'] },
  navigator_table: { names: ['diagnose'] },
  ledger: { names: ['diagnose', 'root-cause'], provenance: { stamp: 'fixture-stamp' } },
  agreement: ['diagnose'],
  contract_only: [],
  table_only: [],
  ledger_only: ['root-cause'],
});
function faceInput(askRes) {
  return {
    identity: { ok: true, room_id: 'room-fixture', repaired: false },
    section: FACE_SECTION,
    ask: askRes,
    capabilityFor: capabilityStub,
    sources: clone(SOURCES_STUB),
    sectionMarker: null,
    now: () => FIXED_NOW,
  };
}

/** runAskAndFace(name): theo-ask askTheoForNest with a recording callTool, then renderTheoFace on its result. */
async function runAskAndFace(name) {
  const r = reply(name);
  const ask = require(THEO_ASK);
  const face = require(THEO_FACE);
  const calls = [];
  const callTool = async (tool, args) => {
    calls.push([tool, clone(args)]);
    if (tool === 'recommend_chain') return clone(r);
    return { rows: [] };
  };
  const askRes = await ask.askTheoForNest({ problem_type: 'IllDefined', frameworks: [] }, {
    callTool, now: () => FIXED_NOW, origin: 'http://127.0.0.1:1',
  });
  const rendered = face.renderTheoFace(faceInput(askRes));
  return { ask: askRes, face: rendered, calls, reply: r };
}

// ---- legs ---------------------------------------------------------------------------------------------------
const PLUGIN_OPTION_KEYS = ['framework', 'confidence', 'commands', 'theo_rank', 'has_command', 'tier_words'];
// Phase 409 P4: method_context is a new top-level plugin key of the brain_ask envelope and the suggest_next reply;
// no Theo table name may collide with it.
const PLUGIN_GROUNDING_KEYS = ['method_context', 'source', 'answer_mode', 'rows', 'problem_type', 'problem_type_source', 'rung_source',
  'coverage', 'chain_coverage', 'coverage_label', 'evidence', 'grounding_order', 'chain_status', 'confidence_source',
  'option_order', 'shape_source', 'lexicon_scope', 'model_shape_ignored', 'chain_tier_words'];
const PLUGIN_OFFER_KEYS = ['method_context', 'problem_type', 'chain', 'grounded', 'unmapped_count', 'chain_input', 'note', 'chain_tier_words'];

const LEGS = [];
function leg(id, label, fn) { LEGS.push({ id, label: id + ' ' + label, fn }); }

leg('S1', 'the key tables are named, frozen and never collide with a plugin key', async () => {
  const k = keysMod();
  assert.deepStrictEqual(k.THEO_STEP_ADDITIVE_KEYS.slice(), ['watchers', 'provenance_tier', 'tier_n_chunks', 'tier_n_sources']);
  // Phase 412 plan 02 (412-DESIGN.md r7 5.4): ranking on the chain; anchors and held_by on a claim (OR-412-7).
  assert.deepStrictEqual(k.THEO_CHAIN_ADDITIVE_KEYS.slice(), ['chain_tier', 'ranking']);
  assert.deepStrictEqual(k.THEO_CLAIM_ADDITIVE_KEYS.slice(), ['provenance_tier', 'holds_by', 'anchors', 'held_by']);
  assert.deepStrictEqual(k.TIER_ORDER.slice(), ['general', 'corpus', 'owner']);
  // Phase 409 P4 (409-DESIGN.md r5 Section 10, r2 5.4): the four method_context read tables.
  // Phase 412 plan 02 (412-DESIGN.md r7 5.4) widens each of the four (never, instruction, quote and how, the conditions).
  assert.deepStrictEqual(k.THEO_RECIPE_KEYS.slice(), ['recipe_id', 'version', 'title', 'status', 'purpose', 'chain_complete', 'never']);
  assert.deepStrictEqual(k.THEO_RECIPE_STEP_KEYS.slice(), ['step_index', 'step_id', 'title', 'expected_output', 'variants', 'frameworks', 'bias_countered', 'instruction']);
  assert.deepStrictEqual(k.THEO_BIAS_ROW_KEYS.slice(), ['bias_id', 'bias', 'audience', 'kinds', 'provenance_tier', 'review_status', 'row_count', 'confidence', 'warning_signs', 'avoidances', 'quote', 'how']);
  assert.deepStrictEqual(k.THEO_ANATOMY_KEYS.slice(), ['claim_text', 'knowledge_type', 'step_ref', 'confidence', 'conditions', 'counter_conditions', 'contested_by']);
  for (const n of ['THEO_STEP_ADDITIVE_KEYS', 'THEO_CHAIN_ADDITIVE_KEYS', 'THEO_CLAIM_ADDITIVE_KEYS', 'TIER_ORDER', 'TIER_WORDS',
    'THEO_RECIPE_KEYS', 'THEO_RECIPE_STEP_KEYS', 'THEO_BIAS_ROW_KEYS', 'THEO_ANATOMY_KEYS']) {
    assert.ok(Object.isFrozen(k[n]), n + ' is not frozen');
  }
  for (const n of ['THEO_RECIPE_KEYS', 'THEO_RECIPE_STEP_KEYS', 'THEO_BIAS_ROW_KEYS', 'THEO_ANATOMY_KEYS']) {
    assert.ok(k[n].indexOf('held_by') === -1, n + ' holds held_by');
    assert.ok(k[n].indexOf('method_context') === -1, n + ' collides with method_context');
  }
  for (const s of k.THEO_STEP_ADDITIVE_KEYS) assert.ok(PLUGIN_OPTION_KEYS.indexOf(s) === -1, 'step key collides with an option key: ' + s);
  for (const c of k.THEO_CHAIN_ADDITIVE_KEYS) {
    assert.ok(PLUGIN_GROUNDING_KEYS.indexOf(c) === -1, 'chain key collides with a grounding key: ' + c);
    assert.ok(PLUGIN_OFFER_KEYS.indexOf(c) === -1, 'chain key collides with an offer key: ' + c);
  }
});

leg('S2', 'pickNamedKeys copies listed own keys only, deep, and skips values JSON cannot carry', async () => {
  const { pickNamedKeys } = keysMod();
  const nested = { a: [1, { b: 2 }] };
  const src = { keep: nested, nul: null, undef: undefined, fn() {}, sym: Symbol('s'), nan: NaN, inf: Infinity,
    big: BigInt(1), str: 'x', num: 3, unlisted: CANARY };
  const circ = {}; circ.self = circ; src.circ = circ;
  const out = pickNamedKeys(src, ['keep', 'nul', 'undef', 'fn', 'sym', 'nan', 'inf', 'big', 'circ', 'str', 'num', 'absent']);
  assert.deepStrictEqual(Object.keys(out), ['keep', 'nul', 'str', 'num']);
  assert.deepStrictEqual(out.keep, nested);
  assert.equal(out.nul, null);
  out.keep.a[1].b = 99;
  assert.equal(nested.a[1].b, 2, 'the copy is not deep');
  assert.equal(JSON.stringify(out).includes(CANARY), false, 'an unlisted key was copied');
  const inherited = Object.create({ str: 'from proto' });
  assert.deepStrictEqual(pickNamedKeys(inherited, ['str']), {}, 'an inherited key was copied');
  for (const bad of [null, undefined, 'str', 7, true, ['keep'], [{ keep: 1 }]]) {
    assert.deepStrictEqual(pickNamedKeys(bad, ['keep', '0']), {}, 'non-object source ' + JSON.stringify(bad));
  }
  const fresh = pickNamedKeys({ x: 1 }, ['x']);
  assert.notEqual(fresh, pickNamedKeys({ x: 1 }, ['x']), 'a new object each call');
});

leg('S3', 'tierWords gives the four plain phrases and null for absent', async () => {
  const { tierWords, TIER_WORDS } = keysMod();
  assert.deepStrictEqual(Object.assign({}, TIER_WORDS), Object.assign({}, PHRASE));
  assert.equal(tierWords('owner'), PHRASE.owner);
  assert.equal(tierWords('corpus'), PHRASE.corpus);
  assert.equal(tierWords('general'), PHRASE.general);
  for (const other of ['community', 'Owner', '', 'unstated', 'constructor', '__proto__', null, 3, 0, {}, []]) {
    assert.equal(tierWords(other), PHRASE.unstated, 'value ' + JSON.stringify(other));
  }
  assert.equal(tierWords(undefined), null);
  // Counts (face only). tier_n_sources counts direct framework-level source links only, so 0 is never printed.
  // OR-412-7, JOBK-31: counts are ignored; the side panel says the tier words only.
  assert.equal(tierWords('corpus', { tier_n_chunks: 12, tier_n_sources: 3 }), PHRASE.corpus);
  assert.equal(tierWords('corpus', { tier_n_chunks: 17, tier_n_sources: 0 }), PHRASE.corpus);
  assert.equal(tierWords('corpus', { tier_n_chunks: 1, tier_n_sources: 1 }), PHRASE.corpus);
  assert.equal(tierWords('corpus', { tier_n_chunks: 5 }), PHRASE.corpus);
  for (const bad of [undefined, null, {}, { tier_n_chunks: 0, tier_n_sources: 2 }, { tier_n_chunks: 2.5 }, { tier_n_chunks: -1 }, { tier_n_chunks: NaN }]) {
    assert.equal(tierWords('corpus', bad), PHRASE.corpus, 'corpus counts ' + JSON.stringify(bad));
  }
  assert.equal(tierWords('owner', { tier_n_chunks: 4, tier_n_sources: 2 }), PHRASE.owner, 'counts only change corpus');
  assert.equal(tierWords('general', { tier_n_chunks: 4 }), PHRASE.general, 'counts only change corpus');
  assert.equal(tierWords('community', { tier_n_chunks: 4 }), PHRASE.unstated, 'counts never rescue an unknown tier');
  assert.ok(!/\b0 source/.test(tierWords('corpus', { tier_n_chunks: 3, tier_n_sources: 0 })), '0 sources printed');
  for (const p of Object.values(PHRASE)) {
    assert.ok(!/[0-9]/.test(p), 'digit in ' + p);
    assert.ok(!/theo|graph|brain|database|score|grounded/i.test(p), 'engine word in ' + p);
  }
  assert.ok(PHRASE.general.indexOf(PHRASE.owner) === -1 && PHRASE.unstated.indexOf(PHRASE.owner) === -1);
});

leg('S4', 'chainTierWords is never stronger than the weakest step', async () => {
  const { chainTierWords } = keysMod();
  const st = (t) => (t === undefined ? { framework: 'F' } : { framework: 'F', provenance_tier: t });
  assert.equal(chainTierWords(undefined, [st(), st()]), null, 'no tier anywhere');
  assert.equal(chainTierWords(undefined, []), null, 'no step and no chain tier');
  assert.equal(chainTierWords(undefined, undefined), null, 'no steps array');
  assert.equal(chainTierWords(undefined, [st('owner'), st('corpus'), st('general')]), PHRASE.general);
  assert.equal(chainTierWords(undefined, [st('owner'), st('corpus')]), PHRASE.corpus);
  assert.equal(chainTierWords(undefined, [st('owner'), st('owner')]), PHRASE.owner);
  assert.equal(chainTierWords('owner', [st('owner'), st('general')]), PHRASE.general, 'chain owner over a general step');
  assert.equal(chainTierWords('general', [st('owner'), st('owner')]), PHRASE.general, 'chain general over owner steps');
  assert.equal(chainTierWords(undefined, [st('owner'), st()]), PHRASE.unstated, 'partial');
  assert.equal(chainTierWords('owner', [st('owner'), st()]), PHRASE.unstated, 'partial with a chain tier');
  assert.equal(chainTierWords(undefined, [st('owner'), st('community')]), PHRASE.unstated, 'unknown step tier');
  assert.equal(chainTierWords('community', [st('owner')]), PHRASE.unstated, 'unknown chain tier');
  assert.equal(chainTierWords(null, [st('owner')]), PHRASE.unstated, 'null chain tier');
  assert.equal(chainTierWords('corpus', [st(), st()]), PHRASE.corpus, 'chain tier alone');
  assert.equal(chainTierWords('owner', []), PHRASE.owner, 'chain tier with no steps');
  assert.equal(chainTierWords(undefined, [st('owner'), null, 'x', st('owner')]), PHRASE.owner, 'non-object steps do not count');
});

leg('S5', 'old build: envelope, chain offer, theo-ask result and face equal the frozen snapshots', async () => {
  const exp = loadFixture().expected;
  assert.ok(exp && exp.old_build_envelope, 'fixture has no expected snapshots');
  const c = await runCompose('old_build');
  same(c.envelope, exp.old_build_envelope, 'envelope');
  const o = await runOffer('old_build');
  same(o.offer, exp.old_build_offer, 'offer');
  const a = await runAskAndFace('old_build');
  same(a.ask, exp.old_build_ask_result, 'theo-ask result');
  same(a.face.body, exp.old_build_face_body, 'face body');
  same(Object.keys(a.face.frontmatter).sort(), exp.old_build_face_frontmatter_keys, 'face frontmatter keys');
  same(a.face.frontmatter, exp.old_build_face_frontmatter, 'face frontmatter');
  same(a.face.recommendations, exp.old_build_face_recommendations, 'face recommendations');
});

leg('S6', 'watchers reach only the option of the step that carries them', async () => {
  const exp = loadFixture().expected;
  const c = await runCompose('old_build_watchers');
  const step2 = c.reply.chain[1];
  const opts = c.envelope.next_gate.options;
  const want = exp.old_build_envelope.next_gate.options;
  assert.equal(opts.length, want.length);
  opts.forEach((o, i) => {
    if (o.framework === step2.framework) {
      assert.deepStrictEqual(o.watchers, step2.watchers);
      const rest = Object.assign({}, o);
      delete rest.watchers;
      same(rest, want[i], 'option ' + i + ' without watchers');
    } else {
      same(o, want[i], 'option ' + i);
    }
  });
  same(c.envelope.grounding, exp.old_build_envelope.grounding, 'grounding');
});

leg('S7', 'Phase 53 announced keys reach the options and the grounding; the canary reaches no output outside the verbatim chain and route arrays', async () => {
  const c = await runCompose('phase53');
  const byName = new Map(c.reply.chain.map((s) => [s.framework, s]));
  for (const o of c.envelope.next_gate.options) {
    const s = byName.get(o.framework);
    assert.deepStrictEqual(Object.keys(o).slice(0, 5), OLD_OPTION_KEYS, 'old option keys first, in order');
    assert.equal(o.provenance_tier, s.provenance_tier, o.framework + ' provenance_tier');
    assert.equal(o.tier_words, PHRASE[s.provenance_tier], o.framework + ' tier_words');
    for (const k of ['tier_n_chunks', 'tier_n_sources']) {
      if (Object.prototype.hasOwnProperty.call(s, k)) assert.equal(o[k], s[k], o.framework + ' ' + k);
      else assert.ok(!Object.prototype.hasOwnProperty.call(o, k), o.framework + ' invented ' + k);
    }
    assert.ok(!Object.prototype.hasOwnProperty.call(o, 'watchers'), 'watchers invented');
  }
  assert.equal(c.envelope.grounding.chain_tier, 'general');
  assert.equal(c.envelope.grounding.chain_tier_words, PHRASE.general);
  const o = await runOffer('phase53');
  const a = await runAskAndFace('phase53');
  // Owner ruling 2026-12-11 (option A): offer.chain and results.route are Theo's reply arrays verbatim (pre-plan
  // behaviour, pinned by S10 and tests/test-c8j-chain-consumer.cjs line 260), so the offer and the theo-ask result
  // are checked outside those two arrays. The envelope and the face are checked whole.
  const offerOutside = clone(o.offer);
  delete offerOutside.chain;
  const askOutside = clone(a.ask);
  if (askOutside.results) delete askOutside.results.route;
  const where = [];
  if (JSON.stringify(c.envelope).includes(CANARY)) where.push('envelope');
  if (JSON.stringify(offerOutside).includes(CANARY)) where.push('offer outside chain');
  if (JSON.stringify(askOutside).includes(CANARY)) where.push('theo-ask result outside route');
  if (JSON.stringify(a.face).includes(CANARY)) where.push('face');
  assert.deepStrictEqual(where, [], 'canary ' + CANARY + ' reached: ' + where.join(', '));
  // Control: the step canary is really planted; only the two verbatim arrays hold it.
  assert.ok(JSON.stringify(o.offer.chain).includes(CANARY), 'control: the step canary is not in offer.chain');
  assert.ok(JSON.stringify(a.ask.results.route).includes(CANARY), 'control: the step canary is not in results.route');
});

leg('S8', 'partial and unknown tiers say "source not stated"; a conflict says the weakest step', async () => {
  const p = await runCompose('partial');
  assert.equal(p.envelope.grounding.chain_tier_words, PHRASE.unstated, 'partial');
  assert.ok(!Object.prototype.hasOwnProperty.call(p.envelope.grounding, 'chain_tier'), 'partial invented chain_tier');
  const u = await runCompose('unknown_tier');
  assert.equal(u.envelope.grounding.chain_tier_words, PHRASE.unstated, 'unknown');
  const unknownOption = u.envelope.next_gate.options.find((x) => x.provenance_tier === 'community');
  assert.ok(unknownOption, 'the unknown-tier option is missing');
  assert.equal(unknownOption.tier_words, PHRASE.unstated);
  const k = await runCompose('conflict');
  assert.equal(k.envelope.grounding.chain_tier, 'owner');
  assert.equal(k.envelope.grounding.chain_tier_words, PHRASE.general, 'conflict');
});

leg('S9', 'Part 8: the recorded wire is the same for every fixture', async () => {
  let queryRef = null;
  let askRef = null;
  for (const name of FIXTURE_NAMES) {
    const c = await runCompose(name);
    assert.deepStrictEqual(c.calls.recommendChain, [['IllDefined', 4, undefined]], name + ' recommendChain calls');
    const q = JSON.stringify(c.calls.query);
    if (queryRef === null) queryRef = q;
    assert.equal(q, queryRef, name + ' query calls');
    const o = await runOffer(name);
    assert.equal(o.calls.recommendChain.length, 1, name + ' offer recommendChain call count');
    assert.equal(o.calls.recommendChain[0].length, 1, name + ' offer recommendChain argument count');
    const a = await runAskAndFace(name);
    const w = JSON.stringify(a.calls);
    if (askRef === null) askRef = w;
    assert.equal(w, askRef, name + ' theo-ask calls');
  }
});

leg('S10', 'the chain offer carries the chain keys and the chain words; old build keys unchanged', async () => {
  const o = await runOffer('phase53');
  assert.deepStrictEqual(o.offer.chain, o.reply.chain);
  assert.equal(o.offer.chain_tier, 'general');
  assert.equal(o.offer.chain_tier_words, PHRASE.general);
  const old = await runOffer('old_build');
  // Phase 412 plan 02 (design 5.4): the old build reply already sent ranking; the offer now carries it after the old keys.
  assert.deepStrictEqual(Object.keys(old.offer), OLD_OFFER_KEYS.concat(['ranking']));
  assert.equal(old.offer.ranking, 'pedagogical');
});

leg('S11', 'theo-ask carries route_chain; the face says each step tier and the weakest-step line', async () => {
  const a = await runAskAndFace('phase53');
  // Phase 412 plan 02 (design 5.4): route_chain also carries ranking, which every fixture reply sends.
  assert.deepStrictEqual(a.ask.results.route_chain, { chain_tier: 'general', ranking: 'pedagogical' });
  const old = await runAskAndFace('old_build');
  assert.deepStrictEqual(old.ask.results.route_chain, { ranking: 'pedagogical' }, 'old build route_chain holds only ranking');
  const sugg = sectionText(a.face.body, H_SUGG);
  assert.ok(sugg, 'no suggestion section');
  const lines = sugg.split('\n');
  for (const s of a.reply.chain) {
    const line = lines.find((l) => /^- Step \d+: /.test(l) && l.indexOf(': ' + s.framework + ' - ') !== -1);
    assert.ok(line, 'no route line for ' + s.framework);
    // OR-412-7, JOBK-31: the face says the tier words only, never a count.
    const words = PHRASE[s.provenance_tier];
    assert.ok(line.indexOf(words) !== -1, s.framework + ' line lacks its tier words: ' + line);
    if (s.provenance_tier === 'general') assert.ok(line.indexOf(PHRASE.owner) === -1, 'general step called owner: ' + line);
  }
  assert.ok(lines.indexOf('The route is only as strong as its weakest step: ' + PHRASE.general + '.') !== -1, 'weakest-step line');
  const lim = sectionText(a.face.body, H_LIM);
  assert.ok(lim && lim.indexOf('A source tier says where a route step comes from, not whether it fits this nest.') !== -1, 'limitation line');
  assert.deepStrictEqual(Object.keys(a.face.frontmatter).sort(), Object.keys(old.face.frontmatter).sort());
  // OR-412-7, JOBK-31: one passage and one source, or zero sources: the tier words only, no count.
  const single = clone(a.ask);
  single.results.route[1].tier_n_chunks = 1;
  single.results.route[1].tier_n_sources = 1;
  const r1 = sectionText(require(THEO_FACE).renderTheoFace(faceInput(single)).body, H_SUGG);
  assert.ok(r1.indexOf(PHRASE.corpus + ' - ') !== -1, 'single count line: ' + r1);
  assert.ok(!/PwS passages? from|\bbacked by \d/.test(r1), 'a count reached the face: ' + r1);
  const zero = clone(a.ask);
  zero.results.route[1].tier_n_sources = 0;
  const r0 = sectionText(require(THEO_FACE).renderTheoFace(faceInput(zero)).body, H_SUGG);
  assert.ok(r0.indexOf(PHRASE.corpus + ' - ') !== -1, 'zero sources line: ' + r0);
  assert.ok(!/\b0 sources?\b/.test(r0), '0 sources printed');
  // Larry's tier_words stays count-free (Part 12): the corpus option says the plain phrase.
  const c53 = await runCompose('phase53');
  const corpusOption = c53.envelope.next_gate.options.find((x) => x.provenance_tier === 'corpus');
  assert.equal(corpusOption.tier_words, PHRASE.corpus);
  // The old build face has no tier words and no weakest-step line.
  const oldSugg = sectionText(old.face.body, H_SUGG);
  for (const p of Object.values(PHRASE)) assert.ok(oldSugg.indexOf(p) === -1, 'old build face shows ' + p);
});

leg('S12', 'docs: the usage note and the response-reading lines', async () => {
  const k = keysMod();
  assert.ok(fs.existsSync(DOC), 'docs/THEO-CONSUMPTION.md missing');
  const doc = fs.readFileSync(DOC, 'utf8');
  const names = [].concat(k.THEO_STEP_ADDITIVE_KEYS, k.THEO_CHAIN_ADDITIVE_KEYS, k.THEO_CLAIM_ADDITIVE_KEYS,
    ['THEO_RECIPE_KEYS', 'THEO_RECIPE_STEP_KEYS', 'THEO_BIAS_ROW_KEYS', 'THEO_ANATOMY_KEYS', 'method_context'],
    k.THEO_RECIPE_KEYS, k.THEO_RECIPE_STEP_KEYS, k.THEO_BIAS_ROW_KEYS, k.THEO_ANATOMY_KEYS,
    ['_composeTheoAsk', 'chainOfferForReach', 'askTheoForNest', 'renderTheoFace', 'brainRoute', 'docs/THEO-FOR-MINDRIANOS.md'],
    Object.values(PHRASE));
  const missing = names.filter((n) => doc.indexOf(n) === -1);
  assert.deepStrictEqual(missing, [], 'the doc lacks');
  assert.ok(!DASH_RE.test(doc), 'the doc holds an em or en dash');
  const qp = fs.readFileSync(QUERY_PATTERNS, 'utf8');
  const qpMissing = ['tier_words', 'chain_tier_words'].concat(Object.values(PHRASE)).filter((n) => qp.indexOf(n) === -1);
  assert.deepStrictEqual(qpMissing, [], 'query-patterns.md lacks');
});

leg('S13', 'the Theo recipe citation is in the sidecar in a valid form, and the frozen agent holds no THEO_RECIPE line', async () => {
  // Gap closure 407: the citation moved out of agents/decision-auditor.md so the agent stays byte-identical
  // to the kill-test freeze (407-KILL-TEST-PREREG.md). tests/test-407-freeze-pin.cjs pins the agent blob.
  const side = JSON.parse(fs.readFileSync(RECIPE_SIDECAR, 'utf8'));
  assert.equal(side.agent, 'agents/decision-auditor.md', 'sidecar agent');
  // 407-theo-recipe: the values of the real read (tool method_recipe on the local Theo build over stdio,
  // 2026-12-11): recipe decision-audit, version 1, status approved, 6 steps, chain_complete true. Moved from
  // the pin recipe_id null, recipe_version null, read_at null, status "none (no Theo recipe yet)".
  assert.equal(side.recipe_id, 'decision-audit', 'sidecar recipe_id');
  assert.equal(side.recipe_version, 1, 'sidecar recipe_version');
  assert.equal(side.read_at, '2026-12-11T13:35:56.423Z', 'sidecar read_at');
  assert.equal(side.status, 'approved', 'sidecar status');
  assert.ok(typeof side._comment === 'string' && side._comment.length > 0, 'sidecar _comment kept');
  assert.ok(typeof side.note === 'string' && side.note.indexOf('freeze') !== -1, 'sidecar note names the freeze');
  assert.ok(side.note.indexOf('never calls Theo at run time') !== -1, 'sidecar note keeps the run-time rule');
  assert.ok(side.note.indexOf('local Theo build') !== -1 && side.note.indexOf('hosted Theo') !== -1,
    'sidecar note names the local Theo build read and the hosted Theo gap');
  const sideText = fs.readFileSync(RECIPE_SIDECAR, 'utf8');
  assert.ok(!DASH_RE.test(sideText), 'em or en dash in the sidecar');
  const text = fs.readFileSync(AGENT, 'utf8');
  assert.equal(text.split('\n').filter((l) => l.startsWith('THEO_RECIPE')).length, 0, 'THEO_RECIPE line in the frozen agent');
  assert.ok(!DASH_RE.test(text), 'em or en dash in the agent');
  assert.ok(text.indexOf('brain_') === -1 && text.indexOf('mcp__') === -1, 'tool name in the agent');
  const doc = fs.readFileSync(DOC, 'utf8');
  assert.ok(doc.indexOf('data/decision-audit-theo-recipe.json') !== -1, 'the doc does not point at the sidecar');
  assert.ok(doc.indexOf('Until Theo dev sends the recipe id and version') === -1, 'the doc still says the recipe is pending');
  assert.ok(doc.indexOf('hosted Theo does not serve') !== -1, 'the doc does not say hosted Theo does not serve the recipe yet');
});

leg('S14', 'probe_live: every table key in a real Theo reply reaches the options, the grounding and the offer', async () => {
  const k = keysMod();
  const c = await runCompose('probe_live');
  const r = c.reply;
  assert.ok(Array.isArray(r.chain) && r.chain.length > 0, 'probe_live has no chain');
  let stepKeysSeen = 0;
  for (const s of r.chain) {
    const o = c.envelope.next_gate.options.find((x) => x.framework === s.framework);
    assert.ok(o, 'no option for ' + s.framework);
    for (const name of k.THEO_STEP_ADDITIVE_KEYS) {
      if (!Object.prototype.hasOwnProperty.call(s, name)) continue;
      stepKeysSeen += 1;
      assert.deepStrictEqual(o[name], s[name], s.framework + ' ' + name);
    }
    if (Object.prototype.hasOwnProperty.call(s, 'provenance_tier')) assert.equal(o.tier_words, PHRASE[s.provenance_tier] || PHRASE.unstated);
  }
  assert.ok(stepKeysSeen > 0, 'probe_live carries no table step key');
  const chainKeys = k.THEO_CHAIN_ADDITIVE_KEYS.filter((n) => Object.prototype.hasOwnProperty.call(r, n));
  for (const name of chainKeys) assert.deepStrictEqual(c.envelope.grounding[name], r[name], 'grounding ' + name);
  const o = await runOffer('probe_live');
  for (const name of chainKeys) assert.deepStrictEqual(o.offer[name], o.reply[name], 'offer ' + name);
  const a = await runAskAndFace('probe_live');
  for (const name of chainKeys) assert.deepStrictEqual(a.ask.results.route_chain[name], r[name], 'route_chain ' + name);
  assert.equal(JSON.stringify(c.envelope.grounding).includes('Real recommend_chain reply'), false, 'the fixture note reached the grounding');
  // The real corpus steps carry tier_n_sources 0: the face says the passage count and never "0 sources".
  const faceSugg = sectionText(a.face.body, H_SUGG);
  for (const s of r.chain.filter((x) => x.provenance_tier === 'corpus')) {
    // OR-412-7, JOBK-31: the tier words only, never the passage count.
    assert.ok(faceSugg.indexOf(s.framework + ' - ' + PHRASE.corpus) !== -1, 'probe_live corpus line for ' + s.framework);
    assert.ok(faceSugg.indexOf('backed by ' + s.tier_n_chunks + ' ') === -1, 'probe_live count for ' + s.framework);
  }
  assert.ok(!/\b0 sources?\b/.test(faceSugg), 'probe_live face printed 0 sources');
});

// ---- main ---------------------------------------------------------------------------------------------------
async function main() {
  const i = process.argv.indexOf('--only');
  const only = i !== -1 && process.argv[i + 1] ? new Set(process.argv[i + 1].split(',').map((s) => s.trim())) : null;
  let failed = 0;
  for (const l of LEGS) {
    if (only && !only.has(l.id)) continue;
    try {
      await l.fn();
      console.log('ok ' + l.label);
    } catch (e) {
      failed += 1;
      console.log('FAIL ' + l.label + ': ' + String((e && e.message) || e).split('\n').join(' '));
    }
  }
  console.log(failed === 0 ? 'all passed' : failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}

if (require.main === module) {
  main();
} else {
  module.exports = { runCompose, runOffer, runAskAndFace, loadFixture, FIXTURE, PHRASE };
}
