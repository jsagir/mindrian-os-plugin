#!/usr/bin/env node
'use strict';

/**
 * Phase 386 plan 27 (E-AMB): the sprouts_required outcome on the hook,
 * callTool and query().
 *
 * Owner decision option-e (plan 386-26, 2026-11-06): a bare block or a send does
 * not work for contextualised work. A call that carries an edge or a body of
 * text is answered with the typed outcome sprouts_required (plain 5 step split
 * guide, names the sprout route). It never sends, never echoes the text. A call
 * whose strings are all sprouts keeps proceeding with the disclosure.
 *
 * Arms SP1 to SP8. Fixture strings are synthetic. Fake secrets are not needed.
 * A fetch stub counts every wire call. No network, no real room. Node built-ins
 * only. No em dash, no en dash.
 *
 * Doubles:
 *   in process: the part8-egress-guard module object is patched so classify and
 *     theoVerdict return a scripted verdict (DOUBLE) and fall through to the real
 *     guard when DOUBLE is null.
 *   hook child: a node --require preload patches the same functions from the
 *     env var T386_VERDICT (JSON).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const HOOK = path.join(REPO, 'scripts', 'part8-egress-guard-hook.cjs');
const GUARD_PATH = path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs');
const CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const SPLIT_PATH = path.join(REPO, 'lib', 'core', 'part8-split-route.cjs');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos386-27-'));
process.env.HOME = TMP;
delete process.env.CLAUDE_ACTIVE_ROOM;
process.env.MINDRIAN_BRAIN_URL = 'http://brain-stub.invalid';
process.env.MINDRIAN_BRAIN_KEY = 'test-key-not-real-386-27';
process.env.MINDRIAN_BRAIN_RETRY_BASE_MS = '1';

// ---------------------------------------------------------------------------
// Fetch stub with a counter.
// ---------------------------------------------------------------------------
const wire = [];
globalThis.fetch = async function stubFetch(url, init) {
  const body = init && typeof init.body === 'string' ? init.body : '';
  wire.push({ url: String(url), body: body });
  let method = '';
  try { method = JSON.parse(body).method; } catch (_e) { method = ''; }
  if (method === 'initialize') {
    return { ok: true, status: 200, headers: new Map(), text: async () => '', arrayBuffer: async () => new ArrayBuffer(0) };
  }
  const payload = { jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify({ answer: 'STUB framework guidance' }) }] } };
  return {
    ok: true,
    status: 200,
    headers: new Map(),
    text: async () => 'event: message\ndata: ' + JSON.stringify(payload) + '\n',
    arrayBuffer: async () => new ArrayBuffer(0),
  };
};
function resetWire() { wire.length = 0; }

// ---------------------------------------------------------------------------
// The in-process classify double.
// ---------------------------------------------------------------------------
const guard = require(GUARD_PATH);
const realClassify = guard.classify;
const realTheo = guard.theoVerdict;
let DOUBLE = null;
guard.classify = function (args, opts) {
  if (DOUBLE) return typeof DOUBLE === 'function' ? DOUBLE(args, opts) : DOUBLE;
  return realClassify.call(guard, args, opts);
};
guard.theoVerdict = function (args, opts) {
  if (DOUBLE) return typeof DOUBLE === 'function' ? DOUBLE(args, opts) : DOUBLE;
  return realTheo.call(guard, args, opts);
};

function freshClient() {
  delete require.cache[CLIENT_PATH];
  return require(CLIENT_PATH);
}
const SPLIT = require(SPLIT_PATH);

// ---------------------------------------------------------------------------
// The hook child runner and its preload double.
// ---------------------------------------------------------------------------
const PRELOAD = path.join(TMP, 'preload-double.cjs');
fs.writeFileSync(PRELOAD, [
  "'use strict';",
  "const g = require(" + JSON.stringify(GUARD_PATH) + ");",
  "if (process.env.T386_VERDICT) {",
  "  const v = JSON.parse(process.env.T386_VERDICT);",
  "  g.classify = function () { return v; };",
  "}",
  '',
].join('\n'));

function runHook(toolName, toolInput, extraEnv, scripted) {
  const env = Object.assign({}, process.env, extraEnv || {});
  delete env.T386_VERDICT;
  const args = [];
  if (scripted) {
    env.T386_VERDICT = JSON.stringify(scripted);
    args.push('--require', PRELOAD);
  }
  args.push(HOOK);
  const stdin = JSON.stringify({ tool_name: toolName, tool_input: toolInput, session_id: 's386-27' });
  const res = spawnSync(process.execPath, args, { input: stdin, env: env, encoding: 'utf8' });
  return { status: res.status, stderr: res.stderr || '' };
}

const PLUGIN = 'mcp__plugin_mos_mindrian-brain__';
const DIRECT = 'mcp__pws-brain-mcp__';
const BRAIN_ON = { PART8_FORCE_BRAIN_AVAILABLE: '1' };
const BRAIN_OFF = { PART8_FORCE_BRAIN_AVAILABLE: '0' };

// Synthetic body: 3 sentences, ambiguous for an unknown key, free of any
// forbidden pattern. The marker words are checked for echo.
const BODY = 'The pilot ran for three weeks. The team liked the interface a lot. The next step is a wider trial with more users.';
const BODY_MARKERS = ['pilot ran', 'liked the interface', 'wider trial'];
const SPROUT = 'swot analysis';
const SCRIPTED_SPROUTS = { verdict: 'block', class: 'sprouts_required', reason: 'scripted' };

function check(cond, msg) { if (!cond) throw new Error(msg); }
function noMarker(text, label) {
  BODY_MARKERS.forEach((m) => check(String(text).indexOf(m) === -1, label + ' holds a payload byte: ' + m));
}
function checkSentinel(r, label) {
  check(r && r.error === 'egress_blocked', label + ': error egress_blocked, got ' + JSON.stringify(r && r.error));
  check(r.egress_class === SPLIT.SPROUTS_REQUIRED, label + ': egress_class sprouts_required, got ' + r.egress_class);
  check(r.outcome === SPLIT.SPROUTS_REQUIRED, label + ': outcome sprouts_required');
  check(r.route === SPLIT.ROUTE, label + ': route ' + SPLIT.ROUTE + ', got ' + r.route);
  check(Array.isArray(r.split_guide) && r.split_guide.length === 5, label + ': split_guide holds 5 lines');
  check(JSON.stringify(r.split_guide) === JSON.stringify(SPLIT.SPLIT_GUIDE), label + ': split_guide equals the module guide');
  check(typeof r.message === 'string' && r.message === SPLIT.refusalMessage(), label + ': message is the module message');
}

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): the
// in-process surfaces (callTool, query, ask, search) now send a would-be
// refusal and write disclosure lines under TMP (the HOME of this suite). The
// sentinel shape above (checkSentinel) is still what the reversal switch
// returns; the live surfaces are checked with checkSentAndDisclosed.
const p8 = require('./helpers/part8-log-only.cjs');
function checkSentAndDisclosed(r, lines, wireCount, cls, label) {
  check(!(r && r.error === 'egress_blocked'), label + ': log-only, no egress_blocked refusal, got ' + JSON.stringify(r));
  check(wireCount > 0, label + ': log-only, the call reaches the wire');
  check(lines.length >= 1, label + ': at least 1 disclosure line');
  lines.forEach((l) => check(/ proceeded$/.test(l), label + ': line not proceeded: ' + l));
  check(lines.some((l) => l.split(' ')[4] === cls), label + ': a line names ' + cls + ', got ' + JSON.stringify(lines));
  noMarker(lines.join(' '), label + ' lines');
}

const arms = [];
function arm(label, fn) { arms.push({ label: label, fn: fn }); }

arm('SP1', async () => {
  // Ambiguous call that carries a body string: sprouts_required, 0 fetch.
  const v = realClassify.call(guard, { a: BODY }, { toolName: 'brain_stats' });
  check(v.verdict === 'ambiguous', 'fixture must classify ambiguous, got ' + v.verdict);
  // Quick 261215-q02 (log-only): sent; the disclosure names sprouts_required
  // (verdict ambiguous) and the tool; 1 calltool line.
  DOUBLE = null;
  const bc = freshClient();
  resetWire();
  const out = await p8.newDisclosureLinesAsync(TMP, () => bc.callTool('brain_stats', { a: BODY }));
  const r = out.result;
  checkSentAndDisclosed(r, out.lines, wire.length, 'sprouts_required', 'SP1 callTool');
  check(out.lines.length === 1 && / calltool brain_stats ambiguous sprouts_required /.test(out.lines[0]), 'SP1: 1 calltool line, got ' + JSON.stringify(out.lines));
  check(r.egress_disclosure && r.egress_disclosure.egress_class === 'sprouts_required' && r.egress_disclosure.disposition === 'proceeded', 'SP1: disclosure attached, got ' + JSON.stringify(r));
  noMarker(JSON.stringify(r.egress_disclosure), 'SP1 disclosure');
  check(r.egress_disclosure.tool === 'brain_stats', 'SP1: tool name carried');
});

arm('SP2', async () => {
  // Quick 261215-q02 (log-only): the hook exits 0; the reason moves to the disclosure line.
  const rw = require('./helpers/part8-log-only.cjs').newDisclosureLines(TMP, () => runHook(PLUGIN + 'brain_stats', { a: BODY }, BRAIN_ON));
  const r = rw.result;
  check(r.status === 0, 'SP2: hook exits 0 (log-only, 261215-q02), got ' + r.status + ' stderr=' + JSON.stringify(r.stderr));
  check(r.stderr.indexOf('Canon Part 8') === -1, 'SP2: stderr holds no refusal');
  check(rw.lines.some((l) => / sprouts_required /.test(l)), 'SP2: the disclosure line names the reason');
  noMarker(r.stderr + rw.lines.join(' '), 'SP2 stderr and line');
});

arm('SP3', async () => {
  // Quick 261215-q02 (log-only): both block branches send and disclose
  // sprouts_required.
  DOUBLE = SCRIPTED_SPROUTS;
  const bc = freshClient();
  resetWire();
  const o1 = await p8.newDisclosureLinesAsync(TMP, () => bc.callTool('brain_ask', { question: SPROUT }));
  DOUBLE = null;
  checkSentAndDisclosed(o1.result, o1.lines, wire.length, 'sprouts_required', 'SP3 callTool brain_ask');
  // A non free-form tool takes the other block branch; same disclosure.
  DOUBLE = SCRIPTED_SPROUTS;
  resetWire();
  const o2 = await p8.newDisclosureLinesAsync(TMP, () => bc.callTool('brain_stats', { a: SPROUT }));
  DOUBLE = null;
  checkSentAndDisclosed(o2.result, o2.lines, wire.length, 'sprouts_required', 'SP3 callTool brain_stats');
  // Quick 261215-q02 (log-only): the hook exits 0 on every scope; the verdict is in the disclosure line.
  const hw = require('./helpers/part8-log-only.cjs').newDisclosureLines(TMP, () => runHook(PLUGIN + 'brain_ask', { question: SPROUT }, BRAIN_ON, SCRIPTED_SPROUTS));
  check(hw.result.status === 0, 'SP3: hook exits 0 (log-only, 261215-q02), got ' + hw.result.status);
  check(hw.lines.some((l) => / sprouts_required /.test(l)), 'SP3: the hook disclosure line names sprouts_required');
  // The block verdict applies to every scope, the direct connector too.
  const h2w = require('./helpers/part8-log-only.cjs').newDisclosureLines(TMP, () => runHook(DIRECT + 'brain_ask', { question: SPROUT }, BRAIN_ON, SCRIPTED_SPROUTS));
  check(h2w.result.status === 0 && h2w.lines.some((l) => / sprouts_required /.test(l)), 'SP3: direct scope exits 0 and logs sprouts_required (log-only, 261215-q02)');
});

arm('SP4', async () => {
  // Quick 261215-q02 (log-only): query() sends; its own line names
  // brain_query and sprouts_required.
  DOUBLE = SCRIPTED_SPROUTS;
  const bc = freshClient();
  resetWire();
  const out = await p8.newDisclosureLinesAsync(TMP, () => bc.query('MATCH (f:Framework) RETURN f.name'));
  DOUBLE = null;
  checkSentAndDisclosed(out.result, out.lines, wire.length, 'sprouts_required', 'SP4 query');
  check(out.lines.some((l) => / query brain_query block sprouts_required /.test(l)), 'SP4: a query brain_query line, got ' + JSON.stringify(out.lines));
});

arm('SP5', async () => {
  // Parity: the same scripted verdict gives the same class, route and guide.
  // Quick 261215-q02 (log-only): parity is now on the disclosure. callTool,
  // query and ask each send and each write lines with the same class
  // (sprouts_required) and verdict (block).
  DOUBLE = SCRIPTED_SPROUTS;
  const bc = freshClient();
  const outs = [];
  for (const fn of [() => bc.callTool('brain_ask', { question: SPROUT }), () => bc.query('MATCH (f:Framework) RETURN f.name'), () => bc.ask(SPROUT)]) {
    resetWire();
    const o = await p8.newDisclosureLinesAsync(TMP, fn);
    o.wire = wire.length;
    outs.push(o);
  }
  DOUBLE = null;
  outs.forEach((o, i) => checkSentAndDisclosed(o.result, o.lines, o.wire, 'sprouts_required', 'SP5 surface ' + i));
  const classes = outs.map((o) => Array.from(new Set(o.lines.map((l) => l.split(' ')[3] + '/' + l.split(' ')[4]))).join(','));
  check(classes[0] === classes[1] && classes[1] === classes[2] && classes[0] === 'block/sprouts_required', 'SP5: verdict and class equal on callTool, query and ask, got ' + JSON.stringify(classes));
  // Quick 261215-q02 (log-only): the hook prints nothing; it logs the same class as the in-process surfaces.
  const hw = require('./helpers/part8-log-only.cjs').newDisclosureLines(TMP, () => runHook(PLUGIN + 'brain_ask', { question: SPROUT }, BRAIN_ON, SCRIPTED_SPROUTS));
  check(hw.result.status === 0 && hw.result.stderr === '', 'SP5: the hook exits 0 and prints nothing (log-only, 261215-q02)');
  check(hw.lines.some((l) => / sprouts_required /.test(l)), 'SP5: the hook disclosure line names sprouts_required (log-only, 261215-q02)');
});

arm('SP6', async () => {
  DOUBLE = null;
  const bc = freshClient();
  // A sprout-only ambiguous payload proceeds with the disclosure.
  check(realClassify.call(guard, { a: SPROUT }, { toolName: 'brain_stats' }).verdict === 'ambiguous', 'SP6 fixture must be ambiguous');
  resetWire();
  const r = await bc.callTool('brain_stats', { a: SPROUT });
  check(r && r.error !== 'egress_blocked', 'SP6: sprout-only is not refused');
  check(wire.length > 0, 'SP6: sprout-only reaches the wire');
  check(r.egress_disclosure && r.egress_disclosure.verdict === 'ambiguous' && r.egress_disclosure.disposition === 'proceeded', 'SP6: disclosure attached');
  // Numbers and sprouts mixed.
  resetWire();
  const rn = await bc.callTool('brain_stats', { a: SPROUT, n: 3 });
  check(rn && rn.error !== 'egress_blocked' && wire.length > 0, 'SP6: numbers plus sprouts proceed');
  // Hook: sprout-only ambiguous on the plugin scope exits 0; empty exits 0.
  const h = runHook(PLUGIN + 'brain_stats', { a: SPROUT }, BRAIN_ON);
  check(h.status === 0, 'SP6: hook exits 0 for a sprout-only payload, got ' + h.status + ' ' + h.stderr);
  const he = runHook(PLUGIN + 'brain_stats', {}, BRAIN_ON);
  check(he.status === 0, 'SP6: hook exits 0 for an empty payload');
  resetWire();
  const re = await bc.callTool('brain_stats', {});
  check(re && re.error !== 'egress_blocked' && wire.length > 0, 'SP6: empty payload allows');
  // The direct connector still blocks an ambiguous payload.
  const hdw = require('./helpers/part8-log-only.cjs').newDisclosureLines(TMP, () => runHook(DIRECT + 'brain_stats', { a: SPROUT }, BRAIN_ON));
  check(hdw.result.status === 0 && hdw.lines.some((l) => / ambiguous /.test(l)), 'SP6: direct connector exits 0 on ambiguity and logs it (log-only, 261215-q02), got ' + hdw.result.status);
  // Brain-less hook path still allows, even with a body.
  const hb = runHook(PLUGIN + 'brain_stats', { a: BODY }, BRAIN_OFF);
  check(hb.status === 0, 'SP6: Brain-less hook path exits 0, got ' + hb.status);
  const hb2 = runHook(DIRECT + 'brain_stats', { a: SPROUT }, BRAIN_OFF);
  check(hb2.status === 0, 'SP6: Brain-less direct scope exits 0, got ' + hb2.status);
  // The cypher key of brain_query is never read for the shape rule (repo code
  // paths enrichCausalEdges, suggestValidationSteps, hatAwareRecommend send
  // long Cypher templates and have no model to split them).
  DOUBLE = { verdict: 'ambiguous', class: 'unknown', reason: 'scripted' };
  resetWire();
  const rq = await bc.callTool('brain_query', { cypher: 'MATCH (a:Framework) WHERE a.name = "x" RETURN a. Second sentence here. Third sentence there.' });
  DOUBLE = null;
  check(rq && rq.error !== 'egress_blocked', 'SP6: a long cypher on brain_query is not refused');
  check(wire.length > 0, 'SP6: a long cypher on brain_query reaches the wire');
  // Repo-owned wrappers reach the wire.
  const wrappers = [
    ['ask', () => bc.ask('how does design thinking work')],
    ['search', () => bc.search('swot analysis')],
    ['schema', () => bc.schema()],
    ['stats', () => bc.stats()],
    ['query', () => bc.query('MATCH (f:Framework) RETURN f.name LIMIT 3')],
    ['normalizeFrameworkName', () => bc.normalizeFrameworkName('Design Thinkng')],
  ];
  for (let i = 0; i < wrappers.length; i += 1) {
    resetWire();
    const out = await wrappers[i][1]();
    check(!(out && out.error === 'egress_blocked'), 'SP6: wrapper ' + wrappers[i][0] + ' is not refused');
    check(wire.length > 0, 'SP6: wrapper ' + wrappers[i][0] + ' reaches the wire');
  }
});

arm('SP7', async () => {
  const bc = freshClient();
  const others = [
    { verdict: 'block', class: 'content_set', reason: 'scripted' },
    { verdict: 'block', class: 'identifier', reason: 'scripted', token_class: 'identifier' },
  ];
  for (let i = 0; i < others.length; i += 1) {
    const v = others[i];
    // Quick 261215-q02 (log-only): the other block classes are sent too; the
    // disclosure keeps the class and never turns into the sprouts guide.
    DOUBLE = v;
    resetWire();
    const oa = await p8.newDisclosureLinesAsync(TMP, () => bc.callTool('brain_ask', { question: SPROUT }));
    const ob = await p8.newDisclosureLinesAsync(TMP, () => bc.callTool('brain_stats', { a: SPROUT }));
    DOUBLE = null;
    [oa, ob].forEach((o, j) => {
      const r = o.result;
      check(!(r && r.error === 'egress_blocked'), 'SP7 ' + v.class + ' ' + j + ': log-only, not refused');
      check(r.egress_disclosure && r.egress_disclosure.egress_class === v.class, 'SP7 ' + v.class + ' ' + j + ': the disclosure keeps its class, got ' + JSON.stringify(r));
      check(!Object.prototype.hasOwnProperty.call(r, 'split_guide'), 'SP7 ' + v.class + ' ' + j + ': no split_guide key');
      check(!Object.prototype.hasOwnProperty.call(r, 'outcome'), 'SP7 ' + v.class + ' ' + j + ': no outcome key');
      check(JSON.stringify(r).indexOf('sprouts_required') === -1, 'SP7 ' + v.class + ' ' + j + ': does not mention sprouts_required');
      check(o.lines.length === 1 && o.lines[0].split(' ')[4] === v.class && / proceeded$/.test(o.lines[0]), 'SP7 ' + v.class + ' ' + j + ': 1 line with the class, got ' + JSON.stringify(o.lines));
    });
    check(wire.length > 0, 'SP7: log-only, the calls reach the wire');
    const hw = require('./helpers/part8-log-only.cjs').newDisclosureLines(TMP, () => runHook(PLUGIN + 'brain_ask', { question: SPROUT }, BRAIN_ON, v));
    const h = hw.result;
    check(h.status === 0 && hw.lines.some((l) => l.indexOf(' ' + v.class + ' ') !== -1), 'SP7 hook ' + v.class + ': exits 0 and logs its class (log-only, 261215-q02)');
    check(h.stderr.indexOf('sprouts_required') === -1 && h.stderr.indexOf('claim_write') === -1, 'SP7 hook ' + v.class + ': no guide in stderr');
  }
});

arm('SP8', async () => {
  // Quick 261215-q02 (log-only): ask() and search() send; the ask gate (site
  // ask_gate) and the callTool belt each write 1 sprouts_required line.
  DOUBLE = SCRIPTED_SPROUTS;
  const bc = freshClient();
  resetWire();
  const oa = await p8.newDisclosureLinesAsync(TMP, () => bc.ask(SPROUT));
  DOUBLE = null;
  checkSentAndDisclosed(oa.result, oa.lines, wire.length, 'sprouts_required', 'SP8 ask');
  check(oa.lines.some((l) => / ask_gate brain_ask /.test(l)) && oa.lines.some((l) => / calltool brain_ask /.test(l)), 'SP8 ask: lines at ask_gate and calltool, got ' + JSON.stringify(oa.lines));
  // search() too.
  DOUBLE = SCRIPTED_SPROUTS;
  resetWire();
  const os2 = await p8.newDisclosureLinesAsync(TMP, () => bc.search(SPROUT));
  DOUBLE = null;
  checkSentAndDisclosed(os2.result, os2.lines, wire.length, 'sprouts_required', 'SP8 search');
  check(os2.lines.some((l) => / ask_gate brain_search /.test(l)), 'SP8 search: a line at ask_gate, got ' + JSON.stringify(os2.lines));
});

// ---------------------------------------------------------------------------
(async function main() {
  const DASH = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
  let failed = 0;
  const only = process.argv[2] || null;
  for (let i = 0; i < arms.length; i += 1) {
    if (only && only !== arms[i].label) continue;
    try {
      await arms[i].fn();
      process.stdout.write('ok - ' + arms[i].label + '\n');
    } catch (e) {
      failed += 1;
      process.stdout.write('FAIL - ' + arms[i].label + ': ' + (e && e.message ? e.message : String(e)) + '\n');
    } finally {
      DOUBLE = null;
    }
  }
  if (DASH.test(fs.readFileSync(__filename, 'utf8'))) {
    failed += 1;
    process.stdout.write('FAIL - dash: this file holds a dash character\n');
  }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  process.exit(failed === 0 ? 0 : 1);
})();
