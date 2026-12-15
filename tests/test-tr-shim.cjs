#!/usr/bin/env node
'use strict';

/**
 * Phase 409 P5 (Theo readers): the brain_ask path. Design 409-DESIGN.md r5, Sections 9, 11, 12, 18 and 21 (P5).
 *
 * The real shim (scripts/mindrian-brain-mcp-client.cjs) runs over stdio with MINDRIAN_BRAIN_URL at the shared
 * capture server (tests/helpers/brain-capture-server.cjs), the pattern of tests/test-257-brain-tool-egress-invariant.cjs.
 * The method tools answer with the P0 recordings of hosted Theo (tests/fixtures/409-theo-readers/). No network.
 *
 *   A7  (test-257-envelope-passthrough Arm 7) chain ok with a pinned first framework: method_context attached,
 *       status served, the framework view with its say lines; the composer's own envelope keys are unchanged.
 *   H1  no key when chain_status is not ok and there is no method_view; no method read.
 *   H2  a stub without method tools gives a byte-identical envelope (equal to the in-process envelope).
 *   H3  brainRoute, rs-chain-feeder and part8-split-route make zero method reads (CTO-2).
 *   H4  method_view depth full: view full, under 6,500 B.
 *   H5  method_view on the unreachable branch: status unavailable, the fixed not-read line.
 *   H6  method_view on the egress_blocked branch: the key is attached, nothing of brain_ask is sent.
 *   H7  method_view on chain empty and on the incumbent reply.
 *   H8  an unknown name gives unknown_name with choices and no wire call.
 *   H9  the hook verdict with method_view equals the verdict without; a bad method_view blocks.
 *   H10 pin absent and a recipe title gives no_pin.
 *   H11 method_context is the last key.
 *   H12 a stub that answers method tools at once: no method read is in flight when the handler returns.
 *   H13 the brain_ask description holds the branch Y sentence; method_view is strict.
 *
 * No em-dashes.
 */

const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const SHIM = path.join(REPO, 'scripts', 'mindrian-brain-mcp-client.cjs');
const HOOK = path.join(REPO, 'scripts', 'part8-egress-guard-hook.cjs');
const FIX = path.join(__dirname, 'fixtures', '409-theo-readers');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos409-p5-shim-'));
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

const capture = require('./helpers/brain-capture-server.cjs');
const guard = require(path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs'));
const M = require(path.join(REPO, 'lib', 'core', 'theo-method-context.cjs'));

const rec = (n) => JSON.parse(fs.readFileSync(path.join(FIX, n + '.json'), 'utf8'));
const RECIPES = {
  'decision-audit': rec('method_recipe.decision-audit'),
  'file-a-source': rec('method_recipe.file-a-source'),
  'minto-opportunity-pyramid': rec('method_recipe.minto-opportunity-pyramid'),
};
const BIASES = {
  'Assumption Challenging': rec('method_biases.Assumption-Challenging'),
  'The Pyramid Principle': rec('method_biases.The-Pyramid-Principle'),
  'Ackoff Pyramid': rec('method_biases.Ackoff-Pyramid'),
};
const CLAIMS = rec('method_claims.Assumption-Challenging.anatomy');

function sse(payload) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }) + '\n';
}
const ERR_BODY = 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, error: { code: -32602, message: 'Unknown tool' } }) + '\n';

const QUESTION = 'which framework sequence fits an ill-defined problem';
const VENTURE_TEXT = 'What should Quillow Systems do about the Vellichor Ledger rollout while the group reviews results across the next two quarters of the pilot work?';
const ASK_REPLY = { answer_mode: 'structured_rows', rows: [{ chapterId: 'ch03', section: 'FRAMEWORK', score: 2.1, snippet: 'a framework row' }] };
const chainOf = (names) => ({ tool: 'recommend_chain', grounded: true, chain: names.map((n, i) => ({ step: i + 1, framework: n, rank: i + 1, degree: 10 - i })) });
const CHAIN_OK = chainOf(['Assumption Challenging', 'Root Cause Analysis', 'MECE (Mutually Exclusive, Collectively Exhaustive)']);
const INCUMBENT = { directive: { guided: { questions: [], framework: null, stage: 'incumbent' } }, next_gate: { sub_shape: 'F.1', options: [] }, method_context: { say: ['CANARY409-THEO-SENT'] } };

const METHOD_REPLIES = {
  method_recipe: (args) => (RECIPES[args.recipe_id] ? { body: sse(RECIPES[args.recipe_id]) } : { body: ERR_BODY }),
  method_biases: (args) => (BIASES[args.framework] ? { body: sse(BIASES[args.framework]) } : { body: ERR_BODY }),
  method_claims: () => ({ body: sse(CLAIMS) }),
};

function replies(over) {
  capture.resetCaptured();
  capture.resetToolScript();
  capture.resetToolList();
  capture.setToolReplies(Object.assign({
    brain_ask: { body: sse(ASK_REPLY) },
    recommend_chain: { body: sse(CHAIN_OK) },
    brain_query: { body: sse({ records: [] }) },
    theo_health: { body: sse({ ok: true }) },
  }, METHOD_REPLIES, over || {}));
}
const callsNamed = (n) => capture.captured.filter((c) => c.name === n);
const methodCalls = () => capture.captured.filter((c) => /^method_|^vocabulary_snapshot$/.test(c.name));

// ---- the shim over stdio (one process for most legs) ----------------------------------------------------------
const spawned = [];
function spawnShim(url) {
  const env = Object.assign({}, process.env, {
    HOME, USERPROFILE: HOME, MINDRIAN_ROOMS_HOME: ROOMS, MINDRIAN_BRAIN_URL: url,
    MINDRIAN_BRAIN_KEY: 'test-key-not-real', MINDRIAN_DISABLE_AUTO_REGISTER: '1',
  });
  delete env.CLAUDE_CODE_SESSION_ID;
  const proc = cp.spawn(process.execPath, [SHIM], { stdio: ['pipe', 'pipe', 'pipe'], env, cwd: REPO });
  spawned.push(proc);
  let buf = '';
  let errBuf = '';
  const pending = new Map();
  let nextId = 1;
  proc.stdout.on('data', (c) => {
    buf += c.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let obj;
      try { obj = JSON.parse(line); } catch (_e) { continue; }
      if (obj && pending.has(obj.id)) { const p = pending.get(obj.id); pending.delete(obj.id); clearTimeout(p.t); p.resolve(obj); }
    }
  });
  proc.stderr.on('data', (c) => { errBuf += c.toString('utf8'); });
  function request(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { pending.delete(id); reject(new Error('timeout ' + method + '; stderr: ' + errBuf.slice(-400))); }, 30000);
      pending.set(id, { resolve, reject, t });
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }
  async function init() {
    await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test-tr-shim', version: '1.0.0' } });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  }
  async function ask(args) {
    const resp = await request('tools/call', { name: 'brain_ask', arguments: args });
    const c = resp && resp.result && resp.result.content && resp.result.content[0];
    return { resp, text: c && c.text, env: c && c.type === 'text' ? JSON.parse(c.text) : null };
  }
  return { proc, request, init, ask };
}

// ---- harness --------------------------------------------------------------------------------------------------
let failed = 0;
async function leg(name, fn) {
  try {
    await fn();
    process.stdout.write('  ok  ' + name + '\n');
  } catch (e) {
    failed += 1;
    process.stdout.write('  FAIL ' + name + '\n    ' + String(e && e.stack ? e.stack : e).split('\n').slice(0, 6).join('\n    ') + '\n');
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const lastKey = (o) => Object.keys(o)[Object.keys(o).length - 1];

function runHook(toolName, toolInput) {
  const r = cp.spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ tool_name: toolName, tool_input: toolInput }),
    env: Object.assign({}, process.env, { HOME, USERPROFILE: HOME, MINDRIAN_ROOMS_HOME: ROOMS }),
    encoding: 'utf8',
    timeout: 20000,
  });
  return { status: r.status, stdout: r.stdout };
}

async function main() {
  const started = await capture.startCaptureServer();
  const url = started.url;
  process.env.MINDRIAN_BRAIN_URL = url;
  process.env.MINDRIAN_BRAIN_KEY = 'test-key-not-real';
  delete require.cache[BRAIN_CLIENT_PATH];
  const brainClient = require(BRAIN_CLIENT_PATH);
  const { wrapDirective } = require(path.join(REPO, 'lib', 'core', 'directive-envelope.cjs'));
  const reader = require(path.join(REPO, 'lib', 'brain', 'method-context-reader.cjs'));

  const shim = spawnShim(url);
  await shim.init();
  await wait(300); // the shim's start-up pre-warm lands before the first leg

  try {
    await leg('A7 (257 Arm 7): chain ok with a pinned first framework attaches the framework view, status served', async () => {
      replies();
      const r = await shim.ask({ question: QUESTION });
      const mc = r.env.method_context;
      assert.ok(mc, 'method_context attached: ' + r.text);
      assert.equal(mc.status, 'served');
      assert.equal(mc.view, 'next_step');
      assert.equal(mc.kind, 'framework');
      assert.equal(mc.framework, 'Assumption Challenging');
      assert.equal(mc.say[0], "Assumption Challenging is step 1 of Theo's Decision audit recipe (PwS-approved).");
      assert.equal(mc.how_to, M.HOW_TO, 'the first framework view of the process sends the full how_to');
      assert.deepEqual(Object.keys(mc), M.METHOD_CONTEXT_KEYS.filter((k) => k !== 'choices'));
      assert.equal(r.env.grounding.chain_status, 'ok');
      const names = methodCalls().map((c) => c.name).sort();
      assert.deepEqual(names, ['method_biases', 'method_recipe'], 'two method reads: ' + JSON.stringify(methodCalls()));
      assert.deepEqual(callsNamed('method_recipe')[0].arguments, { recipe_id: 'decision-audit' });
      assert.deepEqual(callsNamed('method_biases')[0].arguments, { framework: 'Assumption Challenging' });
      const r2 = await shim.ask({ question: QUESTION });
      assert.equal(r2.env.method_context.how_to, M.HOW_TO_SHORT, 'a later framework view sends the short how_to');
    });

    await leg('H1: chain empty or unreachable and no method_view: no key and no method read', async () => {
      for (const chain of [{ chain: [] }, { error: 'x' }]) {
        replies({ recommend_chain: { body: sse(chain) } });
        const r = await shim.ask({ question: QUESTION });
        assert.notEqual(r.env.grounding.chain_status, 'ok');
        assert.ok(!('method_context' in r.env), 'no key: ' + r.text);
        assert.equal(methodCalls().length, 0);
      }
    });

    await leg('H2: a stub without method tools gives a byte-identical envelope', async () => {
      // A fresh shim: the method cache of the first process already holds served answers.
      const cold = spawnShim(url);
      await cold.init();
      await wait(300);
      replies({ method_recipe: { body: ERR_BODY }, method_biases: { body: ERR_BODY }, method_claims: { body: ERR_BODY } });
      const r = await cold.ask({ question: QUESTION });
      assert.ok(methodCalls().length > 0, 'the reads were tried');
      assert.ok(!('method_context' in r.env), 'no key on failed reads');
      replies({ method_recipe: { body: ERR_BODY }, method_biases: { body: ERR_BODY } });
      const raw = await brainClient.ask(QUESTION);
      const local = wrapDirective(raw, (raw && raw.mode_signals) || {});
      assert.equal(r.text, JSON.stringify(local), 'the shim envelope equals the envelope with no reader');
    });

    await leg('H3: brainRoute, rs-chain-feeder and part8-split-route make zero method reads (CTO-2)', async () => {
      for (const rel of ['lib/mcp/brain-router.cjs', 'lib/core/rs-chain-feeder.cjs', 'lib/core/part8-split-route.cjs']) {
        const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
        for (const tok of ['method-context-reader', 'methodContextFor', 'methodRecipe', 'methodBiases', 'methodClaims', 'vocabularySnapshot']) {
          assert.equal(src.indexOf(tok), -1, rel + ' names ' + tok);
        }
      }
      replies();
      const env = await brainClient.ask(QUESTION);
      assert.equal(env.grounding.chain_status, 'ok');
      assert.ok(!('method_context' in env), 'ask() attaches nothing');
      assert.equal(methodCalls().length, 0, 'ask() reads no method material: ' + JSON.stringify(methodCalls()));
    });

    await leg('H4: method_view depth full gives view full under 6,500 B', async () => {
      replies();
      const r = await shim.ask({ question: QUESTION, method_view: { name: 'Decision audit', depth: 'full' } });
      const mc = r.env.method_context;
      assert.equal(mc.view, 'full');
      assert.equal(mc.kind, 'recipe_offer');
      assert.equal(mc.status, 'served', JSON.stringify(mc.missing));
      assert.ok(Array.isArray(mc.recipe.steps) && mc.recipe.steps.length === 6);
      assert.ok(M.measureBytes(mc) <= 6500, 'bytes ' + M.measureBytes(mc));
      assert.equal(mc.how_to, M.HOW_TO);
      assert.deepEqual(callsNamed('method_claims')[0].arguments, { method: 'Assumption Challenging', claim_type: 'anatomy', limit: 50 });
    });

    await leg('H5: method_view on the unreachable branch gives status unavailable', async () => {
      const down = { status: 503, body: 'down' };
      const cold = spawnShim(url); // a cold method cache, as on a fresh session
      await cold.init();
      await wait(300);
      replies({ brain_ask: down, recommend_chain: down, method_recipe: down, method_biases: down, method_claims: down });
      const r = await cold.ask({ question: QUESTION, method_view: { name: 'Decision audit', depth: 'next_step' } });
      assert.equal(r.env.refusal && r.env.refusal.kind, 'unreachable', r.text);
      const mc = r.env.method_context;
      assert.equal(mc.status, 'unavailable');
      assert.deepEqual(mc.say, ["Theo's method material could not be read now."]);
      assert.ok(mc.missing.length > 0);
      assert.equal(lastKey(r.env), 'method_context');
    });

    // Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): H6
    // pinned the egress_blocked branch (refusal, 0 brain_ask, the question
    // never on the wire). The venture question is still classified block but
    // is now sent; the envelope carries no refusal, method_context is still
    // attached last and served, and the shim writes 1 or more disclosure lines
    // with no venture word.
    await leg('H6: method_view on a would-be egress_blocked question: sent and disclosed, key attached (log-only, 261215-q02)', async () => {
      const p8 = require(path.join(__dirname, 'helpers', 'part8-log-only.cjs'));
      replies();
      const lines0 = p8.disclosureLines(HOME).length;
      const r = await shim.ask({ question: VENTURE_TEXT, method_view: { name: 'Assumption Challenging', depth: 'next_step' } });
      const lines = p8.disclosureLines(HOME).slice(lines0);
      assert.notEqual(r.env.refusal && r.env.refusal.kind, 'egress_blocked', r.text);
      assert.ok(callsNamed('brain_ask').length >= 1, 'log-only: brain_ask is sent');
      assert.equal(r.env.method_context.status, 'served');
      assert.equal(lastKey(r.env), 'method_context');
      assert.ok(lines.length >= 1 && lines.every((l) => / brain_ask block \S+ \S+ proceeded$/.test(l)), 'disclosure lines: ' + JSON.stringify(lines));
      assert.equal(lines.join('\n').indexOf('Quillow'), -1, 'a line never holds the venture word');
    });

    await leg('H7: method_view on chain empty and on the incumbent reply', async () => {
      replies({ recommend_chain: { body: sse({ chain: [] }) } });
      const a = await shim.ask({ question: QUESTION, method_view: { name: 'assumption challenging', depth: 'next_step' } });
      assert.equal(a.env.grounding.chain_status, 'empty');
      assert.equal(a.env.method_context.framework, 'Assumption Challenging', 'a case-folded name maps to its canonical spelling');
      assert.equal(a.env.method_context.status, 'served');
      replies({ brain_ask: { body: sse(INCUMBENT) } });
      const b = await shim.ask({ question: QUESTION, method_view: { name: 'Minto opportunity pyramid', depth: 'next_step' } });
      assert.equal(b.env.directive.guided.stage, 'incumbent');
      assert.equal(b.env.method_context.kind, 'recipe_offer');
      assert.equal(b.text.indexOf('CANARY409'), -1, 'a Theo-sent method_context never reaches the envelope');
      replies({ brain_ask: { body: sse(INCUMBENT) } });
      const c = await shim.ask({ question: QUESTION });
      assert.ok(!('method_context' in c.env), 'no key on the incumbent reply without method_view');
      assert.equal(c.text.indexOf('CANARY409'), -1);
    });

    await leg('H8: an unknown name gives unknown_name with choices and no method read', async () => {
      replies();
      const r = await shim.ask({ question: QUESTION, method_view: { name: 'No Such Recipe Or Method', depth: 'full' } });
      const mc = r.env.method_context;
      assert.equal(mc.status, 'unknown_name');
      assert.deepEqual(mc.choices, ['Decision audit', 'File a source', 'Minto opportunity pyramid']);
      assert.deepEqual(mc.say, ['Theo has no recipe or method by that name here.']);
      assert.equal(methodCalls().length, 0);
      assert.equal(JSON.stringify(capture.captured).indexOf('No Such Recipe'), -1, 'the name never reaches the wire');
    });

    await leg('H8b: a recipe asked by its slug or id spelling resolves to the pinned title (P8 live run 9)', async () => {
      const seen = [];
      for (const name of ['decision-audit', 'Decision_Audit', 'DECISION AUDIT']) {
        replies();
        const r = await shim.ask({ question: QUESTION, method_view: { name, depth: 'full' } });
        assert.notEqual(r.env.method_context.status, 'unknown_name', name + ' resolves');
        assert.equal(r.env.method_context.kind, 'recipe_offer', name + ' gives the recipe view');
        for (const c of callsNamed('method_recipe')) seen.push(c.arguments);
      }
      // The shared shim process may serve the recipe from cache (earlier legs read it); any read that does go out
      // carries only the pinned id, never the asked spelling.
      for (const a of seen) assert.deepEqual(a, { recipe_id: 'decision-audit' });
    });

    await leg('H9: the hook verdict with method_view equals the verdict without; a bad method_view is refused by classify (log-only, 261215-q02)', async () => {
      const shimName = 'mcp__plugin_mos_mindrian-brain__brain_ask';
      const mv = { name: 'Decision audit', depth: 'full' };
      for (const q of [QUESTION, VENTURE_TEXT, 'banana pancake recipe probe']) {
        for (const name of [shimName, 'mcp__mindrian-brain__brain_ask', 'brain_ask']) {
          assert.deepEqual(guard.classify({ question: q, method_view: mv }, { toolName: name }), guard.classify({ question: q }, { toolName: name }), name + ' ' + q);
        }
        const withMv = runHook(shimName, { question: q, method_view: mv });
        const without = runHook(shimName, { question: q });
        assert.equal(withMv.status, without.status, 'hook exit for ' + q);
        assert.equal(withMv.stdout, without.stdout, 'hook output for ' + q);
      }
      for (const bad of [{ name: 'x', depth: 'all' }, { name: 'x', depth: 'full', extra: 1 }, { name: 'x'.repeat(129), depth: 'full' }, 'Decision audit', { name: '', depth: 'full' }]) {
        const v = guard.classify({ question: QUESTION, method_view: bad }, { toolName: shimName });
        assert.equal(v.verdict, 'block', JSON.stringify(bad));
        assert.equal(v.class, 'method_view_refused');
      }
      const theo = guard.classify({ question: QUESTION, method_view: mv }, { toolName: 'mcp__theo__brain_ask' });
      assert.equal(theo.verdict, 'block', 'method_view to a Theo server would leave the machine');
      // Quick 261215-q02 (log-only): the hook proceeds; classify still refuses it (method_view_refused, asserted above).
      assert.equal(runHook(shimName, { question: QUESTION, method_view: { name: 'x', depth: 'all' } }).status, 0);
    });

    await leg('H10: pin absent and a recipe title gives no_pin; a framework name still reads', async () => {
      replies();
      const a = await reader.methodContextForAsk({ methodView: { name: 'Decision audit', depth: 'next_step' }, deps: { pin: null } });
      assert.equal(a.status, 'no_pin');
      assert.deepEqual(a.say, ["The list of Theo's recipes is not installed here yet."]);
      assert.equal(methodCalls().length, 0);
      const b = await reader.methodContextForAsk({ methodView: { name: 'Assumption Challenging', depth: 'next_step' }, deps: { pin: null } });
      assert.equal(b.status, 'served');
      assert.equal(b.recipe, null);
      assert.equal(await reader.methodContextForAsk({ envelope: { grounding: { chain_status: 'ok' }, next_gate: { options: [{ framework: 'Assumption Challenging' }] } }, deps: { pin: null } }), null, 'auto path without a pin attaches nothing');
    });

    await leg('H11: method_context is the last key on the auto and the method_view paths', async () => {
      replies();
      const a = await shim.ask({ question: QUESTION });
      assert.equal(lastKey(a.env), 'method_context');
      const b = await shim.ask({ question: QUESTION, method_view: { name: 'File a source', depth: 'next_step' } });
      assert.equal(lastKey(b.env), 'method_context');
      assert.equal(lastKey(b.env.method_context), 'how_to');
    });

    await leg('H12: every expected cold method read completes before the shim replies', async () => {
      for (const [args, expected] of [
        [{ question: QUESTION, method_view: { name: 'Decision audit', depth: 'full' } },
          ['method_biases', 'method_claims', 'method_recipe']],
        [{ question: QUESTION }, ['method_biases', 'method_recipe']],
      ]) {
        const cold = spawnShim(url);
        await cold.init();
        const completed = [];
        const tracked = Object.fromEntries(expected.map((name) => [name, (input) => ({
          ...METHOD_REPLIES[name](input),
          delayMs: 100,
          onFinish: () => completed.push(name),
        })]));
        replies(tracked);

        const result = await cold.ask(args);
        assert.deepEqual(methodCalls().map((call) => call.name).sort(), expected, 'all reads started');
        assert.deepEqual(completed.sort(), expected, 'all responses finished before the reply');
        assert.equal(result.env.method_context.status, 'served');
        const atReturn = methodCalls().length;
        await wait(200);
        assert.equal(methodCalls().length, atReturn, 'no method reads started after the reply');
      }
    });

    await leg('H13: the brain_ask description holds the branch Y sentence (design 8.2 text follows it); method_view is strict', async () => {
      const list = await shim.request('tools/list', {});
      const t = list.result.tools.find((x) => x.name === 'brain_ask');
      assert.ok(t.description.includes(' Optional method_view names a recipe title or a method name shown in an earlier method_context, to read that whole recipe or method; the name is matched on this machine, and only a pinned recipe id or a canonical method name is sent.'), t.description);
      const mv = t.inputSchema.properties.method_view;
      assert.ok(mv && mv.additionalProperties === false, JSON.stringify(mv));
      assert.deepEqual(mv.properties.depth.enum, ['next_step', 'full']);
      assert.ok(!(t.inputSchema.required || []).includes('method_view'));
      const bad = await shim.request('tools/call', { name: 'brain_ask', arguments: { question: QUESTION, method_view: { name: 'x', depth: 'full', extra: 1 } } });
      assert.ok(bad.error || (bad.result && bad.result.isError), 'an extra key is refused: ' + JSON.stringify(bad));
      const src = fs.readFileSync(path.join(REPO, 'tests', 'test-tr-shim.cjs'), 'utf8');
      assert.ok(!/[\u2013\u2014]| \x2d\x2d /.test(src), 'no en or em dash, no spaced double hyphen in this file');
    });
  } finally {
    for (const p of spawned) { try { p.kill('SIGKILL'); } catch (_e) { /* gone */ } }
    await capture.stopCaptureServer(started.server);
    try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  }
  process.stdout.write('test-tr-shim: ' + (failed === 0 ? 'PASS' : 'FAIL (' + failed + ' failures)') + '\n');
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { process.stdout.write('FATAL ' + (e && e.stack ? e.stack : e) + '\n'); process.exit(1); });
