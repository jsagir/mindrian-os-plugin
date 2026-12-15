#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 02 (design 412-DESIGN.md r7, section 5.2 "Projections", OR-412-7): the claim evidence fields on
 * the brain_ask path (_projectFrameworkClaims).
 *
 *   C1  (JOBK-17 projection half) per claim: source_kinds (anchorLabel only, enum, at most 2), held_by and
 *       contested_by (capped 120, else null), holds_when and not_when (anatomy.conditions and
 *       anatomy.counter_conditions, capped 200, omitted when absent); anchorId and label are dropped.
 *   C2  a lead alone still gets no claims read (_claimsTarget unchanged).
 *
 * A string over its cap is dropped, never cut, the rule of every other projected Theo text in brain-client.cjs.
 * Plan 412-06 appends the CLAIM_LINE render legs. node:test, CJS. No em or en dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-claims-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-claims-key';

const REPO = path.resolve(__dirname, '..');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const F = require('./fixtures/411/fixtures.cjs');
delete require.cache[BRAIN_CLIENT_PATH];
const bc = require(BRAIN_CLIENT_PATH);
const { _projectFrameworkClaims, _attachFrameworkClaims } = bc._test;

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// A claim in Theo's wire order (Theo src/mcp/content/method-claims.ts, read only).
function claim(text, extra, anatomyExtra) {
  return Object.assign({
    claimId: 'claim-fx-' + text,
    reviewStatus: 'proposed',
    basis: 'source-quote',
    anchors: [],
    provenance_tier: 'corpus',
    holds_by: null,
    held_by: null,
    anatomy: Object.assign({ claim_text: text, knowledge_type: 'heuristic', step_ref: null, conditions: null,
      counter_conditions: null, quote: null, confidence: 0.8, origin: null, contested_by: null }, anatomyExtra || {}),
  }, extra || {});
}
const anchor = (anchorLabel, anchorId, label) => ({ anchorLabel, anchorId, label });

test('C1 (JOBK-17): source_kinds holds at most 2 enum anchorLabel values; anchorId and label are dropped', () => {
  const c = claim('A fixture claim.', {
    anchors: [anchor('PwsChunk', 'pws-fx-1', 'strong'), anchor('Concept', 'cx-1', null), anchor('MethodologyChunk', 'm-fx-1', 'ns-fx'), anchor('Chunk', 'c-fx-1', null)],
  });
  const [row] = _projectFrameworkClaims({ claims: [c] });
  assert.deepStrictEqual(row.source_kinds, ['PwsChunk', 'MethodologyChunk']);
  const text = JSON.stringify(row);
  for (const leak of ['pws-fx-1', 'm-fx-1', 'c-fx-1', 'cx-1', 'strong', 'ns-fx', 'anchorId', 'anchorLabel', '"anchors"', '"label"']) {
    assert.equal(text.includes(leak), false, 'row carries ' + leak);
  }
  for (const kind of ['PwsChunk', 'MethodologyChunk', 'Chunk', 'BrainRecord']) {
    const [r] = _projectFrameworkClaims({ claims: [claim('k', { anchors: [anchor(kind, 'id', 'legacy-record')] })] });
    assert.deepStrictEqual(r.source_kinds, [kind]);
  }
  for (const anchors of [[], null, undefined, 'PwsChunk', [anchor('Other', 'x', null), null, 7, anchor(7, 'y', null)]]) {
    const [r] = _projectFrameworkClaims({ claims: [claim('k', { anchors })] });
    assert.deepStrictEqual(r.source_kinds, [], 'anchors ' + JSON.stringify(anchors));
  }
});

test('C1b (JOBK-17): held_by and contested_by are capped at 120, else null', () => {
  const [r] = _projectFrameworkClaims({ claims: [claim('h', { held_by: 'Fixture Holder Method' }, { contested_by: 'Fixture Contesting Method' })] });
  assert.equal(r.held_by, 'Fixture Holder Method');
  assert.equal(r.contested_by, 'Fixture Contesting Method');
  const [atCap] = _projectFrameworkClaims({ claims: [claim('h', { held_by: 'x'.repeat(120) }, { contested_by: 'y'.repeat(120) })] });
  assert.equal(atCap.held_by, 'x'.repeat(120));
  assert.equal(atCap.contested_by, 'y'.repeat(120));
  const [over] = _projectFrameworkClaims({ claims: [claim('h', { held_by: 'x'.repeat(121) }, { contested_by: 'y'.repeat(121) })] });
  assert.equal(over.held_by, null);
  assert.equal(over.contested_by, null);
  for (const v of [null, undefined, '', 7, ['a'], { a: 1 }]) {
    const [n] = _projectFrameworkClaims({ claims: [claim('h', { held_by: v }, { contested_by: v })] });
    assert.ok(has(n, 'held_by') && n.held_by === null, 'held_by ' + JSON.stringify(v));
    assert.ok(has(n, 'contested_by') && n.contested_by === null, 'contested_by ' + JSON.stringify(v));
  }
});

test('C1c (JOBK-17): holds_when and not_when come from the anatomy conditions, capped 200, omitted when absent', () => {
  const [r] = _projectFrameworkClaims({ claims: [claim('w', null, { conditions: 'the team owns the decision', counter_conditions: 'the facts are already settled' })] });
  assert.equal(r.holds_when, 'the team owns the decision');
  assert.equal(r.not_when, 'the facts are already settled');
  const [atCap] = _projectFrameworkClaims({ claims: [claim('w', null, { conditions: 'c'.repeat(200), counter_conditions: 'd'.repeat(200) })] });
  assert.equal(atCap.holds_when.length, 200);
  assert.equal(atCap.not_when.length, 200);
  const [over] = _projectFrameworkClaims({ claims: [claim('w', null, { conditions: 'c'.repeat(201), counter_conditions: 'd'.repeat(201) })] });
  assert.equal(has(over, 'holds_when'), false);
  assert.equal(has(over, 'not_when'), false);
  const [none] = _projectFrameworkClaims({ claims: [claim('w')] });
  assert.equal(has(none, 'holds_when'), false);
  assert.equal(has(none, 'not_when'), false);
});

test('C1d: the row keeps its 2026-12-14 fields and gains no score, rank, quote or confidence', () => {
  const c = claim('Fixture owner claim.', { provenance_tier: 'owner', basis: 'owner-directed', held_by: 'Fixture Holder',
    anchors: [anchor('PwsChunk', 'p1', 'strong')] }, { step_ref: 'Step fixture', quote: 'CANARY412QUOTE', confidence: 0.93 });
  const [r] = _projectFrameworkClaims({ claims: [c] });
  assert.deepStrictEqual(Object.keys(r), ['text', 'from', 'kind', 'step', 'status', 'source_kinds', 'held_by', 'contested_by']);
  assert.equal(r.text, 'Fixture owner claim.');
  assert.equal(r.from, 'owner');
  const text = JSON.stringify(r);
  for (const leak of ['CANARY412QUOTE', '0.93', 'confidence', 'rank', 'score']) assert.equal(text.includes(leak), false, 'row carries ' + leak);
});

test('C2: a tag lead alone gets no claims read; a named row does', async () => {
  const lead = F.meaningRow('Fixture Lead Only', { fRank: 1, fScore: 2 });
  lead.matched_via = 'anchor_text';
  lead.match = { fulltext: lead.match.fulltext };
  const out = await bc._test._composeTheoAsk({ answer_mode: 'structured_rows', rows: [lead], search_mode: 'anchor_fulltext' },
    F.QUESTION, F.depsChain2(), { rung: 'IllDefined' });
  const calls = [];
  const spy = async (name) => { calls.push(name); return { status: 'served', data: { claims: [claim('x')] } }; };
  await _attachFrameworkClaims(out, { methodClaims: spy });
  assert.deepStrictEqual(calls, []);
  const named = await bc._test._composeTheoAsk(F.namedPayload(), F.QUESTION, F.depsChain2(), { rung: 'IllDefined' });
  await _attachFrameworkClaims(named, { methodClaims: spy });
  assert.equal(calls.length, 1);
  const row = named.grounding.rows.find((r) => r.kind === 'framework');
  assert.ok(Array.isArray(row.claims) && has(row.claims[0], 'source_kinds'), 'the named row claims lack source_kinds');
});

// ---- C3 (design 5.9, OR-412-7, Part 12): the F.1 option confidence never reaches person-facing text ---------------
// Traced path: brain-client _blendConfidence -> next_gate.options[].confidence -> lib/mcp/brain-router.cjs topConf
// (rec.confidence of a Brain-ranked recommendation) -> the '**Confidence:** NN%' line of the act, act-chain,
// act-dry-run and act-swarm outputs in lib/mcp/tool-router.cjs. That line is now empty for a Brain-ranked
// recommendation, fresh (source brain) or cached (source cache, provenance.method brain_ask_ranked_options).
test('C3: a Brain-ranked recommendation shows no confidence number; a local one keeps its line', () => {
  const tr = require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'));
  const { confidenceLine } = tr._test;
  const conf = bc._test._blendConfidence(1, NaN, 4, false);
  assert.equal(typeof conf, 'number');
  const pct = (conf * 100).toFixed(0);
  const provenance = { provider: 'brain', method: 'brain_ask_ranked_options' };
  for (const rec of [{ source: 'brain', confidence: conf, provenance }, { source: 'cache', confidence: conf, provenance }]) {
    const line = confidenceLine(rec);
    assert.equal(line, '', 'source ' + rec.source);
    assert.equal(/\d/.test(line), false);
    assert.equal(line.includes(pct), false);
  }
  assert.equal(confidenceLine({ source: 'local-fallback', confidence: 0.6 }), '**Confidence:** 60%');
  // Every act output reads the line through confidenceLine; no other site formats rec.confidence.
  const src = fs.readFileSync(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'), 'utf8');
  assert.equal((src.match(/rec\.confidence \* 100/g) || []).length, 1, 'a second site formats rec.confidence');
});

// ---- Plan 412-06 (design 5.4 CLAIM_LINE, 5.9, OR-412-7, JOBK-17 render half, JOBK-25) ---------------------------
// The method context (lib/core/theo-method-context.cjs) says at most one claim line, built from CLAIM_LINE. These
// legs are the plan 06 legs C2 and C3; they carry the numbers C4 and C5 here because plan 02 already used C2 and C3.
const MC = require(path.join(REPO, 'lib', 'core', 'theo-method-context.cjs'));
const K412 = require(path.join(REPO, 'lib', 'core', 'theo-additive-keys.cjs'));
const FX409 = path.join(__dirname, 'fixtures', '409-theo-readers');
const DA_LOCAL = (() => {
  const { offer, ...rest } = JSON.parse(fs.readFileSync(path.join(FX409, 'method_recipe.decision-audit.offer-v2.json'), 'utf8')).recipes[0];
  return rest;
})();
const BI_AC_412 = JSON.parse(fs.readFileSync(path.join(FX409, 'method_biases.Assumption-Challenging.json'), 'utf8'));
const OFFER_TARGET = { kind: 'recipe_offer', recipe_id: 'decision-audit' };

function methodClaim(text, extra, anatomyExtra) {
  return Object.assign({
    claimId: 'mclaim::fx412::' + text.length,
    reviewStatus: 'proposed',
    anchors: [],
    provenance_tier: 'corpus',
    holds_by: null,
    held_by: null,
    anatomy: Object.assign({ claim_text: text, knowledge_type: 'heuristic', step_ref: null, conditions: null,
      counter_conditions: null, confidence: 0.5, contested_by: null }, anatomyExtra || {}),
  }, extra || {});
}
function claimsAnswer(claims) {
  return { method: 'Assumption Challenging', resolvedMethod: { name: 'Assumption Challenging' }, truncated: false, claims };
}
function fullView(claims) {
  return MC.buildMethodContext({ view: 'full', status: 'served', target: OFFER_TARGET, recipe: DA_LOCAL, biases: BI_AC_412,
    claim: claimsAnswer(claims), howTo: MC.HOW_TO });
}
const claimLines = (mc) => mc.say.filter((l) => l.includes('; source: '));

test('C4 (plan 06 leg C2, JOBK-17 render): one claim line from CLAIM_LINE; parts only when Theo filled them; no number', () => {
  const full = methodClaim('Customers hire a product to make progress.', {
    anchors: [{ anchorLabel: 'ExternalSource', anchorId: 'x1' }, { anchorLabel: 'PwsChunk', anchorId: 'p1' }],
    held_by: 'Owner team',
  }, { conditions: 'the market exists', counter_conditions: 'a regulated buyer', contested_by: null, confidence: 0.987654 });
  full.tier_n_chunks = 4242;
  full.tier_n_sources = 5151; // Codex r1 m1: the counts sit on the claim that is said
  const other = methodClaim('A second claim that is never said.', { tier_n_sources: 31337 }, { confidence: 0.123456 });
  const mc = fullView([full, other]);
  const lines = claimLines(mc);
  assert.equal(lines.length, 1, 'exactly one claim line: ' + JSON.stringify(mc.say));
  const want = 'Customers hire a product to make progress. (PwS sources, not reviewed; source: a PwS book passage; held by Owner team; holds when the market exists; not when a regulated buyer)';
  assert.equal(lines[0], want);
  // The same line from the constants (rule 10: no copy of the string in the method context).
  const filled = K412.CLAIM_LINE
    .replace('{claim}', 'Customers hire a product to make progress.')
    .replace('{source_tag}', 'PwS sources, not reviewed')
    .replace('{source_kind}', K412.SOURCE_KIND_WORDS.PwsChunk)
    .replace('{held}', K412.CLAIM_LINE_PARTS.held.replace('{held_by}', 'Owner team'))
    .replace('{holds}', K412.CLAIM_LINE_PARTS.holds.replace('{holds_when}', 'the market exists'))
    .replace('{not_holds}', K412.CLAIM_LINE_PARTS.not_holds.replace('{not_when}', 'a regulated buyer'))
    .replace('{contested}', '');
  assert.equal(lines[0], filled);
  // The claim line follows the warning line.
  const watchAt = mc.say.findIndex((l) => l.startsWith('Watch for: '));
  assert.ok(watchAt !== -1 && mc.say.indexOf(lines[0]) === watchAt + 1, 'the claim line follows the warning line');
  // No number from Theo reaches a say line.
  const said = mc.say.join('\n');
  for (const n of ['987', '0.98', '4242', '5151', '31337', '123']) assert.equal(said.includes(n), false, 'a say line holds ' + n);
  // Codex r1 m1: a bias row count of 7 and a bias confidence are not said either.
  const biases = structuredClone(BI_AC_412);
  for (const v of biases.vulnerabilities) { v.row_count = 7; v.confidence = 0.777; v.general_evidence_count = 8888; }
  const mcB = MC.buildMethodContext({ view: 'full', status: 'served', target: OFFER_TARGET, recipe: DA_LOCAL, biases,
    claim: claimsAnswer([full]), howTo: MC.HOW_TO });
  const saidB = mcB.say.filter((l) => !/^Step \d+: /.test(l)).join('\n');
  assert.equal(/\d/.test(saidB), false, 'a digit outside a step position: ' + saidB);
  assert.equal(/\d/.test(lines[0]), false, 'the claim line holds a digit');

  // A contest is said when Theo filled it; a held_by over its cap (120) is dropped whole, not cut.
  const contested = methodClaim('Price signals value.', { held_by: 'h'.repeat(121) }, { contested_by: 'A behavioural school' });
  assert.deepEqual(claimLines(fullView([contested])),
    ['Price signals value. (PwS sources, not reviewed; source: source not stated; contested by A behavioural school)']);

  // A claim with only its text.
  const bare = methodClaim('Only the claim text.');
  assert.deepEqual(claimLines(fullView([bare])), ['Only the claim text. (PwS sources, not reviewed; source: source not stated)']);
});

test('C5 (plan 06 leg C3, JOBK-17): the claim line never says an anchorId, a claim id or a quote', () => {
  const c = methodClaim('Claims carry their evidence.', {
    claimId: 'mclaim::CLAIM-ID-412-06',
    anchors: [{ anchorLabel: 'MethodologyChunk', anchorId: 'ANCHOR-ID-412-06', label: 'ANCHOR-LABEL-412-06' }],
    held_by: 'Method team',
  }, { quote: 'QUOTE-412-06 from the source' });
  const mc = fullView([c]);
  const lines = claimLines(mc);
  assert.equal(lines.length, 1);
  assert.equal(lines[0], 'Claims carry their evidence. (PwS sources, not reviewed; source: a method text passage; held by Method team)');
  const text = JSON.stringify(mc);
  for (const banned of ['CLAIM-ID-412-06', 'ANCHOR-ID-412-06', 'ANCHOR-LABEL-412-06', 'QUOTE-412-06', 'mclaim']) {
    assert.equal(text.includes(banned), false, 'the method context shows ' + banned);
  }
});

// ---- Plan 412-09 orchestrator decision 2 (Part 12 "words, no scores or counts", design 5.9, OR-412-7) -----------
// 412-02 removed the Theo confidence number from the act text. The local route (local heuristic, routing table)
// still printed '**Confidence:** NN%'. No act output shows a confidence number for any recommendation now. The leg
// runs the real orchestration handler with brain-router recommend and validateChain stubbed.
test('C6 (decision 2): act, act-chain, act-dry-run and act-swarm show no confidence number, local or Theo', async () => {
  const tr = require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'));
  const br = require(path.join(REPO, 'lib', 'mcp', 'brain-router.cjs'));
  const registered = new Map();
  const server = {
    registerTool(name, config, handler) { registered.set(name, handler); },
    server: { getClientCapabilities() { return {}; } },
  };
  const roomDir = path.join(ROOMS, 'room-412-09');
  fs.mkdirSync(roomDir, { recursive: true });
  tr.registerRouterTools(server, roomDir, REPO, null, 'cli');
  const handler = registered.get('orchestration');
  assert.equal(typeof handler, 'function');
  const saved = { recommend: br.recommend, validateChain: br.validateChain };
  const provenance = { provider: 'brain', method: 'brain_ask_ranked_options' };
  const recs = [
    { source: 'local-fallback', confidence: 0.6, chain: ['Assumption Challenging'], reasoning: 'routing table' },
    { source: 'local', confidence: 0.85, chain: ['Assumption Challenging'], reasoning: 'local heuristic' },
    { source: 'brain', confidence: 0.73, chain: ['Assumption Challenging'], reasoning: 'ranked', provenance },
  ];
  try {
    br.validateChain = () => ({ valid: true });
    for (const rec of recs) {
      br.recommend = async () => rec;
      const pct = (rec.confidence * 100).toFixed(0) + '%';
      for (const command of ['act', 'act-chain', 'act-dry-run', 'act-swarm']) {
        const res = await handler({ command }, {});
        const text = res.content.map((c) => c.text).join('\n');
        assert.ok(text.includes('**Source:** ' + rec.source), command + ' ran the act branch for ' + rec.source);
        assert.equal(/confidence/i.test(text.split('### ')[0]), false, command + ' (' + rec.source + ') names a confidence');
        assert.equal(text.includes(pct), false, command + ' (' + rec.source + ') shows ' + pct);
      }
    }
  } finally {
    br.recommend = saved.recommend;
    br.validateChain = saved.validateChain;
  }
  const src = fs.readFileSync(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'), 'utf8');
  assert.equal(/rec\.confidence/.test(src), false, 'tool-router reads rec.confidence for person text');
});
