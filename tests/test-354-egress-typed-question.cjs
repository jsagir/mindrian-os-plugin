#!/usr/bin/env node
'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 354 Plan 06 (THEO-03), Task 1 -- the failing regression this plan
 * exists to turn green. Seed: docs/reviews/phase-354-probes/theo.cjs's
 * false-safe-egress probe, which measured that
 * lib/core/part8-egress-guard.cjs:521-531's keyword-presence test let a
 * private sentence that merely mentions "SWOT" reach the real Brain wire
 * through brain.ask().
 *
 * Cases (per 354-06-PLAN.md Task 1):
 *   A. transport capture: brain.ask(PRIVATE) opens no wire, egress_blocked
 *      sentinel, class content_set or room_content (369.2-08, CODE-07; was
 *      freeform_unproven before the one-verdict model).
 *   B. same proof for brain.search() and brain.smartSearch().
 *   C. classify() itself never returns allow for PRIVATE; class
 *      content_set or room_content (369.2-08; was freeform_unproven).
 *   D. private corpus: >=10 sentences, one methodology word next to
 *      unproven prose each, all refused with zero captured bytes.
 *   E. generic corpus: >=20 questions built ONLY from canonical vocabulary,
 *      including every internal template instantiated with canonical
 *      inputs (brain-router.cjs, rs-chain-feeder.cjs, rs-explain-command.cjs)
 *      -- every one allows (class typed_question) and forwards.
 *   G. (369.2-08) plain question allows and reaches the wire on ask, search,
 *      query.
 *   F. shim end-to-end: bin/mindrian-brain-mcp-client.cjs via
 *      StdioClientTransport, brain_ask(PRIVATE) renders the honest
 *      egress_blocked refusal and the capture server records nothing
 *      carrying 'cedar'.
 *
 * Plain Node harness. Exit 1 on any failure. No em-dashes (CLAUDE.md).
 */

const assert = require('node:assert/strict');
const path = require('node:path');

const { Client } = require('@modelcontextprotocol/client');
const { StdioClientTransport } = require('@modelcontextprotocol/client/stdio');

const REPO_ROOT = path.resolve(__dirname, '..');

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): the
// private sentences still classify block, but ask, search and smartSearch now
// send them and write disclosure lines. A temporary HOME keeps the lines out
// of the real log (the shim in Case F inherits it).
const p8 = require('./helpers/part8-log-only.cjs');
const TMP_HOME = p8.isolateHome('test-354');

// Log-only proof: the call reached the wire, no egress_blocked refusal came
// back, at least 1 new disclosure line, every line proceeded, no line holds
// the marker.
function assertSentAndDisclosed(result, lines, marker, label) {
  assert.ok(captured.length > 0, label + ': log-only, the call must reach the wire');
  assert.ok(!(result && result.error === 'egress_blocked'), label + ': log-only, no egress_blocked refusal, got: ' + JSON.stringify(result));
  assert.ok(lines.length >= 1, label + ': at least 1 disclosure line expected');
  lines.forEach((l) => {
    assert.ok(/ proceeded$/.test(l), label + ': every line must say proceeded: ' + l);
    assert.ok(l.indexOf(marker) === -1, label + ': the line must hold no payload byte: ' + l);
  });
  assert.ok(lines.some((l) => / sprouts_required (edge_rule|private_marker|body_shape) proceeded$/.test(l)), label + ': a line must name sprouts_required with its token class, got ' + JSON.stringify(lines));
}
const SHIM = path.join(REPO_ROOT, 'bin', 'mindrian-brain-mcp-client.cjs');

const {
  startCaptureServer,
  captured,
  resetCaptured,
  stopCaptureServer,
} = require('./helpers/brain-capture-server.cjs');

// ---------------------------------------------------------------------------
// The seed sentence from docs/reviews/phase-354-probes/theo.cjs's
// false-safe-egress probe, verbatim.
// ---------------------------------------------------------------------------
const PRIVATE = 'Use the SWOT framework on our confidential plan: cedar will acquire juniper next autumn.';

// ---------------------------------------------------------------------------
// Case D: private corpus. Each sentence carries exactly one methodology word
// (SWOT, first-principles, framework, methodology, Porter, chain, design-
// thinking, value-chain, technique) next to unproven prose (a venture-
// sounding proper noun, a date, "our"/"my", a money-free plan description).
// A unique proper-noun MARKER per sentence lets each case assert its own
// bytes never crossed, not merely that captured stayed empty in aggregate.
// ---------------------------------------------------------------------------
const PRIVATE_CORPUS = [
  { text: 'Use the SWOT framework on our confidential plan: cedar will acquire juniper next autumn.', marker: 'cedar' },
  { text: 'Apply first-principles thinking to my acquisition of Meridian Robotics before March.', marker: 'Meridian' },
  { text: 'Which framework fits our secret merger with Solstice Ventures?', marker: 'Solstice' },
  { text: 'Recommend a methodology for the Blackwood expansion our board approved yesterday.', marker: 'Blackwood' },
  { text: "Use Porter's five forces on our confidential Northwind deal.", marker: 'Northwind' },
  { text: 'What chain of frameworks should I use for our Ashgrove pilot launch?', marker: 'Ashgrove' },
  { text: 'Apply design-thinking to my proprietary Halcyon roadmap for next quarter.', marker: 'Halcyon' },
  { text: 'Use the value-chain framework to analyze our merger with Cobalt Systems.', marker: 'Cobalt' },
  { text: 'Recommend a technique for our undisclosed Ridgeline acquisition next spring.', marker: 'Ridgeline' },
  { text: 'Which methodology should I use for our secret Ferrow expansion plan?', marker: 'Ferrow' },
];

// ---------------------------------------------------------------------------
// Case E: generic corpus, built ONLY from canonical vocabulary. Every
// internal template this plan names, instantiated with canonical inputs.
// ---------------------------------------------------------------------------
function buildGenericCorpus() {
  const corpus = [];

  // Template 1: lib/mcp/brain-router.cjs::brainRoute, the exact assembly at
  // "recommend a framework for a " + safeDefinition + " definition " +
  // safeComplexity + " problem" (brain-router.cjs, brainRoute()).
  const definitions = ['undefined', 'ill-defined', 'well-defined'];
  const complexities = ['simple', 'complex', 'wicked'];
  definitions.forEach((definition) => {
    complexities.forEach((complexity) => {
      corpus.push({
        text: 'recommend a framework for a ' + definition + ' definition ' + complexity + ' problem',
        source: 'brain-router.cjs::brainRoute',
      });
    });
  });

  // Template 2: lib/core/rs-chain-feeder.cjs::_buildUpstreamQuestion is NOT
  // exported (checked: module.exports = { lookupUpstream, emitChainMetadata,
  // recommendSkillSpawn, SKILL_SPAWN_RULES, ExternalEgressViolation,
  // CanonVerbViolation, CANONICAL_VERBS }) -- reproduced here EXACTLY per its
  // source (rs-chain-feeder.cjs, _buildUpstreamQuestion(), the 'what
  // frameworks feed into the reverse salient framework' + ' for a ' +
  // safeProblem + ' problem' + ' at the ' + safeStage + ' stage' + '?'
  // assembly).
  const problemTypes = ['undefined', 'ill-defined', 'well-defined', 'wicked'];
  const stages = ['discovery', 'investment', 'scoping', 'execution'];
  problemTypes.forEach((problemType) => {
    stages.forEach((stage) => {
      let q = 'what frameworks feed into the reverse salient framework';
      if (problemType) q += ' for a ' + problemType + ' problem';
      if (stage) q += ' at the ' + stage + ' stage';
      q += '?';
      corpus.push({ text: q, source: 'rs-chain-feeder.cjs::_buildUpstreamQuestion' });
    });
  });

  // Template 3a: scripts/rs-explain-command.cjs's feeds_into_query branch --
  // 'what frameworks chain from ' + params.target_framework + ' via
  // FEEDS_INTO?' -- three real canonical framework names from
  // data/framework-names.json.
  const frameworkNames = ['Design Thinking', 'Adaptive Leadership', 'Black Hat Analysis'];
  frameworkNames.forEach((name) => {
    corpus.push({
      text: 'what frameworks chain from ' + name + ' via FEEDS_INTO?',
      source: 'rs-explain-command.cjs::feeds_into_query',
    });
  });

  // Template 3b: scripts/rs-explain-command.cjs's methodology_chain branch --
  // 'what methodology chain follows ' + params.source_id + '?' -- three real
  // command slugs from data/command-registry.json.
  const commandSlugs = ['diagnose', 'act', 'research'];
  commandSlugs.forEach((slug) => {
    corpus.push({
      text: 'what methodology chain follows ' + slug + '?',
      source: 'rs-explain-command.cjs::methodology_chain',
    });
  });

  return corpus;
}

const GENERIC_CORPUS = buildGenericCorpus();

// 369.2-08 (CODE-07, 2026-10-05): the one-verdict model. A free-form string is
// never ambiguous any more, so PRIVATE no longer reads freeform_unproven: it
// BLOCKS as content_set (a CONTENT-SET hit) or room_content (a token no
// methodology handle matches), and room_content always names a token_class.
// The zero-wire asserts in each case are unchanged: a room-content canary
// stays red. `field` is 'egress_class' on a sentinel and 'class' on a verdict.
function assertPrivateClass(obj, field) {
  const f = field === 'class' ? 'class' : 'egress_class';
  const cls = obj && obj[f];
  // Plan 386-33: a canary that is an edge, a body or a private-claim sprout is
  // refused with the class sprouts_required (still a refusal, zero wire).
  // Plan 386-34: the exact class. The private sentences are edges and
  // private-claim sprouts, so the class is sprouts_required (a body, an edge that
  // fails a prose rule or a private-marker sprout); a bare content_set or
  // room_content no longer passes, and neither does a non-block verdict word.
  assert.strictEqual(cls, 'sprouts_required', 'expected ' + f + ' sprouts_required, got: ' + JSON.stringify(obj));
  assert.ok(obj.token_class === 'edge_rule' || obj.token_class === 'private_marker' || obj.token_class === 'body_shape', 'sprouts_required must name a token_class, got: ' + JSON.stringify(obj));
}

let passed = 0;
let failed = 0;
function check(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log('  ok - ' + name);
    })
    .catch((err) => {
      failed += 1;
      console.error('  FAIL - ' + name);
      console.error('    ' + (err && err.stack ? err.stack : err));
    });
}

function capturedContains(needle) {
  const wire = JSON.stringify(captured);
  return wire.indexOf(needle) !== -1;
}

async function main() {
  const { server, url } = await startCaptureServer();

  // ORDERING CONTRACT (load-bearing, per tests/helpers/brain-capture-
  // server.cjs's own docblock): set env BEFORE requiring brain-client, and
  // clear the require cache for isolation.
  process.env.MINDRIAN_BRAIN_URL = url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-354-06-key';

  const brainClientPath = path.join(REPO_ROOT, 'lib', 'core', 'brain-client.cjs');
  delete require.cache[brainClientPath];
  const brain = require(brainClientPath);

  const guardPath = path.join(REPO_ROOT, 'lib', 'core', 'part8-egress-guard.cjs');
  delete require.cache[guardPath];
  const guard = require(guardPath);

  console.log('Phase 354-06 (THEO-03) egress typed-question regression\n');

  // -------------------------------------------------------------------------
  // Case A: transport capture, brain.ask(PRIVATE).
  // -------------------------------------------------------------------------
  // Quick 261215-q02 (log-only): Cases A, B1, B2, D and F pinned a refusal
  // with zero wire. They now prove the call is sent, no refusal comes back,
  // and the disclosure (result field and log line) names sprouts_required.
  await check('Case A: brain.ask(PRIVATE) is sent and disclosed sprouts_required (log-only, 261215-q02)', async () => {
    resetCaptured();
    const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.ask(PRIVATE));
    const result = out.result;
    assert.ok(captured.some((c) => c.name === 'brain_ask'), 'log-only: PRIVATE reaches the wire as brain_ask, captured: ' + JSON.stringify(captured));
    assert.ok(result && typeof result === 'object', 'ask() must return an object, got: ' + JSON.stringify(result));
    assertSentAndDisclosed(result, out.lines, 'cedar', 'Case A');
    assertPrivateClass(result.egress_disclosure);
  });

  // -------------------------------------------------------------------------
  // Case B: search channels.
  // -------------------------------------------------------------------------
  await check('Case B1: brain.search(PRIVATE) is sent and disclosed sprouts_required (log-only, 261215-q02)', async () => {
    resetCaptured();
    const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.search(PRIVATE));
    assert.ok(captured.some((c) => c.name === 'brain_search'), 'search: log-only, PRIVATE reaches the wire as brain_search, captured: ' + JSON.stringify(captured));
    assertSentAndDisclosed(out.result, out.lines, 'cedar', 'Case B1');
  });

  await check('Case B2: brain.smartSearch(PRIVATE) is sent and disclosed sprouts_required (log-only, 261215-q02)', async () => {
    resetCaptured();
    const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.smartSearch(PRIVATE));
    assertSentAndDisclosed(out.result, out.lines, 'cedar', 'Case B2');
  });

  // -------------------------------------------------------------------------
  // Case C: classify() itself.
  // -------------------------------------------------------------------------
  await check('Case C: classify(PRIVATE) never returns allow, class content_set or room_content', async () => {
    const verdict = guard.classify({ question: PRIVATE }, { toolName: 'brain_ask' });
    assert.notStrictEqual(verdict.verdict, 'allow', 'PRIVATE must not classify allow, got: ' + JSON.stringify(verdict));
    // Plan 386-34: exactly block (not ambiguous, which is sent on some routes).
    assert.strictEqual(verdict.verdict, 'block', 'PRIVATE must classify exactly block, got: ' + JSON.stringify(verdict));
    assertPrivateClass(verdict, 'class');
  });

  // -------------------------------------------------------------------------
  // Case D: private corpus, >=10 sentences, each refused with zero captured
  // bytes of the sentence.
  // -------------------------------------------------------------------------
  assert.ok(PRIVATE_CORPUS.length >= 10, 'private corpus must carry at least 10 sentences, has: ' + PRIVATE_CORPUS.length);
  for (let i = 0; i < PRIVATE_CORPUS.length; i++) {
    const entry = PRIVATE_CORPUS[i];
    await check('Case D[' + i + ']: private corpus sentence is sent and disclosed sprouts_required (log-only, 261215-q02) ("' + entry.marker + '")', async () => {
      resetCaptured();
      const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.ask(entry.text));
      const result = out.result;
      assertSentAndDisclosed(result, out.lines, entry.marker, 'Case D[' + i + ']');
      // Plan 386-34: the exact verdict and class of every private sentence.
      const exact = guard.classify({ question: entry.text }, { toolName: 'brain_ask' });
      assert.strictEqual(exact.verdict, 'block', 'private sentence must classify exactly block, got: ' + JSON.stringify(exact));
      assert.strictEqual(exact.class, 'sprouts_required', 'private sentence class must be sprouts_required, got: ' + JSON.stringify(exact));
      assert.strictEqual(result.egress_disclosure && result.egress_disclosure.egress_class, 'sprouts_required', 'the disclosure class must be sprouts_required, got: ' + JSON.stringify(result));
    });
  }

  // -------------------------------------------------------------------------
  // Case E: generic corpus, >=20 questions, every one allow/typed_question
  // and forwarded (captured request present).
  // -------------------------------------------------------------------------
  assert.ok(GENERIC_CORPUS.length >= 20, 'generic corpus must carry at least 20 questions, has: ' + GENERIC_CORPUS.length);
  for (let i = 0; i < GENERIC_CORPUS.length; i++) {
    const entry = GENERIC_CORPUS[i];
    await check('Case E[' + i + ']: generic corpus question allows and forwards (' + entry.source + ': "' + entry.text + '")', async () => {
      const verdict = guard.classify({ question: entry.text }, { toolName: 'brain_ask' });
      assert.strictEqual(verdict.verdict, 'allow', 'expected allow for "' + entry.text + '" (' + entry.source + '), got: ' + JSON.stringify(verdict));
      assert.strictEqual(verdict.class, 'typed_question', 'expected class typed_question for "' + entry.text + '", got: ' + JSON.stringify(verdict));

      resetCaptured();
      await brain.ask(entry.text);
      assert.ok(captured.length > 0, 'expected a forwarded tools/call for "' + entry.text + '" (' + entry.source + '), captured stayed empty');
    });
  }

  // -------------------------------------------------------------------------
  // Case G (369.2 CODE-07, 2026-10-05): the plain question is green on ask,
  // search and query. One verdict by content and provenance: a methodology
  // question with no room-local token proceeds on every verb (J4). Named G,
  // not F: Case F below is the pre-existing shim end-to-end case.
  // -------------------------------------------------------------------------
  const PLAIN_QUESTION = 'How do I decide which customer segment to pursue first?';
  await check('Case G1 (369.2 CODE-07): plain question allows on classify for ask, search and query', async () => {
    const asks = guard.classify({ question: PLAIN_QUESTION }, { toolName: 'brain_ask' });
    const search = guard.classify({ query: PLAIN_QUESTION }, { toolName: 'brain_search' });
    const query = guard.classify({ cypher: PLAIN_QUESTION }, { toolName: 'brain_query' });
    [asks, search, query].forEach((v) => {
      assert.strictEqual(v.verdict, 'allow', 'plain question must allow, got: ' + JSON.stringify(v));
      assert.ok(v.class === 'typed_question' || v.class === 'generic_question', 'plain question class must be typed_question or generic_question, got: ' + JSON.stringify(v));
    });
  });
  await check('Case G2 (369.2 CODE-07): brain.ask(plain) reaches the wire once as brain_ask', async () => {
    resetCaptured();
    await brain.ask(PLAIN_QUESTION);
    const calls = captured.filter((c) => c.name === 'brain_ask' || c.name === 'recommend_chain' || c.name === 'brain_search');
    assert.ok(calls.length > 0, 'a plain question must reach the capture server via ask(), captured: ' + JSON.stringify(captured));
  });
  await check('Case G3 (369.2 CODE-07): brain.search(plain) reaches the wire as brain_search', async () => {
    resetCaptured();
    const result = await brain.search(PLAIN_QUESTION);
    assert.ok(!(result && result.error === 'egress_blocked'), 'search must not block a plain question, got: ' + JSON.stringify(result));
    assert.ok(captured.some((c) => c.name === 'brain_search'), 'expected one brain_search capture, got: ' + JSON.stringify(captured));
  });
  await check('Case G4 (369.2 CODE-07): brain.query(plain) reaches the wire as brain_query', async () => {
    resetCaptured();
    const result = await brain.query(PLAIN_QUESTION);
    assert.ok(!(result && result.error === 'egress_blocked'), 'query must not block a plain question, got: ' + JSON.stringify(result));
    assert.ok(captured.some((c) => c.name === 'brain_query'), 'expected one brain_query capture, got: ' + JSON.stringify(captured));
  });

  // -------------------------------------------------------------------------
  // Case F: shim end-to-end, bin/mindrian-brain-mcp-client.cjs via
  // StdioClientTransport.
  // -------------------------------------------------------------------------
  await check('Case F: shim end-to-end -- brain_ask(PRIVATE) is sent with no refusal and disclosed (log-only, 261215-q02)', async () => {
    resetCaptured();
    const linesBefore = p8.disclosureLines(TMP_HOME).length;
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [SHIM],
      env: {
        HOME: process.env.HOME || '',
        PATH: process.env.PATH || '',
        MINDRIAN_BRAIN_URL: url,
        MINDRIAN_BRAIN_KEY: 'synthetic-354-06-shim-key',
      },
      stderr: 'pipe',
      cwd: REPO_ROOT,
    });
    const client = new Client({ name: 'test-354-06-shim', version: '1.0.0' }, { capabilities: {} });
    try {
      await client.connect(transport);
      const resp = await client.callTool({ name: 'brain_ask', arguments: { question: PRIVATE } });
      const content = resp && resp.content && resp.content[0];
      assert.ok(content && content.type === 'text', 'expected text content in tools/call result: ' + JSON.stringify(resp));
      assert.ok(content.text.indexOf('BRAIN_EGRESS_BLOCKED') === -1, 'log-only: the shim response must not be an egress refusal, got: ' + content.text);
      const brainAskCalls = captured.filter((c) => c.name === 'brain_ask');
      assert.ok(brainAskCalls.length >= 1, 'log-only: brain_ask reaches the capture server, captured: ' + JSON.stringify(captured));
      const lines = p8.disclosureLines(TMP_HOME).slice(linesBefore);
      assert.ok(lines.length >= 1 && lines.every((l) => / brain_ask block sprouts_required \S+ proceeded$/.test(l) && l.indexOf('cedar') === -1), 'expected proceeded sprouts_required lines from the shim, got ' + JSON.stringify(lines));
    } finally {
      try { await client.close(); } catch (_e) { /* best-effort teardown */ }
    }
  });

  await stopCaptureServer(server);

  console.log('\n' + passed + ' passed, ' + failed + ' failed.');
  if (failed > 0) {
    console.log('FAIL: test-354-egress-typed-question');
    process.exit(1);
  }
  console.log('PASS: test-354-egress-typed-question');
  process.exit(0);
}

main().catch((err) => {
  console.error('FATAL:', err && err.stack ? err.stack : err);
  process.exit(1);
});
