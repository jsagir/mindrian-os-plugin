#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 413: one Theo route for the plugin and its mods. The legs of DESIGN r6 Section 4.
 * One function per leg; EXPECTED_STATE holds the state each leg must show at the current HEAD.
 * W0 (413-01) wrote every leg with its W0 state; each later plan flips its own wave to green.
 *
 * CLI:
 *   --wave <id>     run the legs of that wave; exit 1 on any red
 *   --pending <id>  run the legs of that wave and of every later wave; exit 1 when one does not
 *                   equal EXPECTED_STATE (a leg that turns green early fails, so a change cannot land unseen)
 *   --expect-w0     the same as --pending W1a
 *   --strict        run every leg; exit 1 on any red
 *   --leg <ID>      run one leg and print its state
 *   (no argument)   --expect-w0
 * Exit 77 (ENV GAP) when a needed leg could not run (node:sqlite missing, mod loader missing) and
 * nothing else is red. A skipped leg never counts as green.
 *
 * Groups: main (in this process), hook (spawns scripts/part8-egress-guard-hook.cjs), room (a child
 * of this file with a temp HOME and a fixture room), mod (a child that loads the mod sources and
 * lib/mos-face/dist through Node type stripping and a resolve hook). No leg reaches the real Theo.
 *
 * No em-dashes and no en-dashes. License: BSL 1.1.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const SELF = __filename;
const WAVES = ['W1a', 'W1b', 'W1c', 'W1d', 'W2c', 'W2d', 'W2e', 'W3a', 'W3b', 'W4'];

// The state each leg must show at the current HEAD. W0 values; later plans flip their own wave.
const EXPECTED_STATE = {
  M1: 'red', M2: 'red', CG1: 'red',
  T1: 'red',
  H1: 'green', H1s: 'red', H2: 'green', H3: 'red',
  N1: 'red', N2: 'green',
  R1: 'red', R1b: 'red', R1c: 'red', R1d: 'red', R2: 'green', R2b: 'red', R3: 'red',
  S2: 'red',
  E1: 'red',
  S1: 'red', F1: 'red', F2a: 'red', F2b: 'red', F2d: 'red', F2e: 'red',
  W1: 'red', W2: 'red', W3: 'red', W4: 'red',
  G2: 'red', G3: 'red', G4: 'green',
};

const SHIM = 'mcp__plugin_mos_mindrian-brain__';
const HOOK = path.join(ROOT, 'scripts', 'part8-egress-guard-hook.cjs');
const DISP = path.join(ROOT, 'lib', 'core', 'part8-disposition.cjs');
const SANITIZE = path.join(ROOT, 'lib', 'core', 'brain-response-sanitize.cjs');
const GUARD = path.join(ROOT, 'lib', 'core', 'part8-egress-guard.cjs');
const LOG_REL = path.join('.mindrian', 'telemetry', 'part8-egress-disclosure.log');
const ISO = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z';
const EMAIL_Q = 'Ask jane.doe@example.com about the pilot';
const WRITE_TEXT = 'Canon Part 8: Brain writes from this client are blocked (write_blocked).';

function read(rel) { try { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch (_e) { return null; } }
function tmpDir(tag) { return fs.mkdtempSync(path.join(os.tmpdir(), 'mos413-' + tag + '-')); }

// ===========================================================================
// main group
// ===========================================================================
function fresh(p) { delete require.cache[p]; return require(p); }

function legM1() {
  const s = fresh(SANITIZE);
  const errs = [];
  const yes = [SHIM + 'brain_ask', 'mcp__mindrian-brain__brain_ask', 'mcp__plugin_other_mindrian-brain__brain_ask'];
  const no = ['mcp__theo__brain_ask', 'mcp__theo-context__normalize_framework_name', 'mcp__claude_ai_Theo-Claude__canon_search', 'mcp__pws-brain-mcp__brain_ask', 'mcp__x__brain_ask'];
  for (const n of yes) if (s.isBrainTool(n) !== true) errs.push('isBrainTool false for ' + n);
  for (const n of no) if (s.isBrainTool(n) !== false) errs.push('isBrainTool true for ' + n);
  for (const k of ['isBrainShapedTool', 'isShimBackedBrainTool', 'BRAIN_SHAPED_TOOL_MATCHER', 'SHIM_BACKED_BRAIN_TOOL_MATCHER']) {
    if (k in s) errs.push('brain-response-sanitize still exports ' + k);
  }
  for (const rel of ['scripts/brain-response-sanitize-hook.cjs', 'scripts/part8-egress-guard-hook.cjs', 'lib/core/brain-response-sanitize.cjs']) {
    const t = read(rel) || '';
    if (/isBrainShapedTool|isShimBackedBrainTool/.test(t)) errs.push(rel + ' still names a retired matcher');
  }
  return errs.length ? errs.join('; ') : null;
}

function hookEntryMatcher(hooks, phase, scriptName) {
  const out = [];
  for (const entry of (hooks.hooks && hooks.hooks[phase]) || []) {
    for (const h of entry.hooks || []) {
      if (typeof h.command === 'string' && h.command.includes(scriptName)) out.push(entry.matcher);
    }
  }
  return out;
}

function legM2() {
  const s = fresh(SANITIZE);
  const hooks = JSON.parse(read('hooks/hooks.json'));
  const pre = hookEntryMatcher(hooks, 'PreToolUse', 'part8-egress-guard-hook.cjs');
  const post = hookEntryMatcher(hooks, 'PostToolUse', 'brain-response-sanitize-hook.cjs');
  if (pre.length !== 1 || post.length !== 1) return 'entries found: pre ' + pre.length + ', post ' + post.length;
  const errs = [];
  if (pre[0] !== s.BRAIN_TOOL_MATCHER) errs.push('PreToolUse Part 8 matcher is not BRAIN_TOOL_MATCHER');
  if (post[0] !== s.BRAIN_TOOL_MATCHER) errs.push('PostToolUse sanitizer matcher is not BRAIN_TOOL_MATCHER');
  return errs.length ? errs.join('; ') : null;
}

function legCG1() {
  delete require.cache[SANITIZE];
  const g = fresh(path.join(ROOT, 'scripts', 'check-tool-grants.cjs'));
  const text = '---\nname: x\ndescription: d\nallowed-tools:\n  - ' + SHIM + 'brain_write\n  - mcp__theo__brain_ask\n---\nbody\n';
  const found = g.frontmatterBrainLines(text);
  const of = (needle) => found.filter((f) => String(f.text).includes(needle)).map((f) => f.pattern);
  const shim = of(SHIM + 'brain_write');
  const theo = of('mcp__theo__brain_ask');
  const errs = [];
  if (shim.indexOf('PB1') === -1) errs.push('PB1 does not flag the shim brain_write grant: ' + JSON.stringify(shim));
  if (theo.indexOf('PB1') !== -1) errs.push('PB1 still flags mcp__theo__brain_ask (OR-413-3)');
  return errs.length ? errs.join('; ') : null;
}

const OPERATIONAL = ['room_bind', 'graph_write', 'gate_render', 'gate_answer', 'chain_run', 'suggest_next', 'context_assemble', 'claim_write'];
function legT1() {
  const g = fresh(GUARD);
  const errs = [];
  for (const n of OPERATIONAL) {
    // Expected verdict written in W0: a content tool scans the payload, so an email gives block.
    const v = g.classify({ text: 'ask jane.doe@example.com about it' }, { toolName: SHIM + n, roomDir: null });
    if (v.class === 'operational_tool' || v.class === 'auth_tool') errs.push(n + ' class ' + v.class);
    else if (v.verdict !== 'block') errs.push(n + ' verdict ' + v.verdict + ' class ' + v.class + ' (expected block)');
  }
  if (fs.existsSync(path.join(ROOT, 'data', 'theo-tool-classes.json'))) errs.push('data/theo-tool-classes.json exists');
  return errs.length ? errs.join('; ') : null;
}

function legH3() {
  const t = read('scripts/part8-egress-guard-hook.cjs') || '';
  const errs = [];
  for (const k of ['--inner', 'runParent', 'hook-deadline']) if (t.includes(k)) errs.push('hook source names ' + k);
  if (fs.existsSync(path.join(ROOT, 'lib', 'hmi', 'part8-egress-gate.cjs'))) errs.push('lib/hmi/part8-egress-gate.cjs exists');
  return errs.length ? errs.join('; ') : null;
}

function legN1() {
  const g = fresh(GUARD);
  const errs = [];
  for (const raw of ['Reverse Salient', 'Blended Finance']) {
    const v = g.classify({ raw }, { toolName: SHIM + 'normalize_framework_name', roomDir: null });
    if (v.verdict !== 'allow') errs.push(raw + ': ' + v.verdict + ' ' + v.class);
  }
  return errs.length ? errs.join('; ') : null;
}

function legN2() {
  const g = fresh(GUARD);
  const errs = [];
  for (const raw of ['jane.doe@example.com', 'Dr. Jane Smith, PhD']) {
    const v = g.classify({ raw }, { toolName: SHIM + 'normalize_framework_name', roomDir: null });
    if (v.verdict !== 'block') errs.push(raw + ': ' + v.verdict + ' ' + v.class);
  }
  const n = g.classify({ raw: 'Nested Hierarchies' }, { toolName: SHIM + 'normalize_framework_name', roomDir: null });
  if (!(n.verdict === 'allow' && n.class === 'typed_read_shape')) errs.push('Nested Hierarchies: ' + n.verdict + ' ' + n.class);
  return errs.length ? errs.join('; ') : null;
}

function legS2() {
  const b = fresh(path.join(ROOT, 'lib', 'core', 'brain-client.cjs'));
  const errs = [];
  if (typeof b.search !== 'function') errs.push('search is not exported');
  if (b.smartSearch !== b.search) errs.push('smartSearch is not the search function');
  if (/RESOURCE_EXHAUSTED/.test(read('lib/core/brain-client.cjs') || '')) errs.push('brain-client still names RESOURCE_EXHAUSTED');
  return errs.length ? errs.join('; ') : null;
}

function legE1() {
  const t = read('scripts/mindrian-brain-mcp-client.cjs') || '';
  const errs = [];
  const want = 'Keyword search over the book text: each row has chapterId, section, score and a short snippet. Send search terms.';
  if (!t.includes(want)) errs.push('brain_search description is not the C5 text');
  if (t.includes('generic methodology language')) errs.push('the query note still says generic methodology language');
  return errs.length ? errs.join('; ') : null;
}

function grepFiles(args, cwd) {
  const r = spawnSync('grep', args, { cwd: cwd || ROOT, encoding: 'utf8' });
  return (r.stdout || '').split('\n').filter(Boolean).sort();
}

function legG2() {
  const one = grepFiles(['-rlIE', 'pws-brain-mcp|PWS_[Bb]rain|pinecone-brain|neo4j-brain|[A-Za-z0-9_-]+__brain_\\[', '.',
    '--exclude-dir=node_modules', '--exclude-dir=.planning', '--exclude-dir=.git', '--exclude-dir=.claude', '--exclude-dir=r-and-d',
    '--exclude-dir=tests', '--exclude-dir=docs', '--exclude-dir=dist', '--exclude=CHANGELOG.md', '--exclude=run-feynman-tests.cjs',
    '--exclude=brain-server-resolution.test.cjs']);
  const two = grepFiles(['-rlIE', 'pws-brain-mcp|PWS_[Bb]rain|pinecone-brain|neo4j-brain', 'dist']);
  const errs = [];
  if (JSON.stringify(one) !== JSON.stringify(['./lib/core/doctor/class-m-brain-smoke.cjs'])) errs.push('line 1 prints ' + one.length + ' files: ' + one.slice(0, 6).join(', '));
  if (two.length !== 0) errs.push('line 2 prints ' + two.length + ' dist files');
  return errs.length ? errs.join('; ') : null;
}

function legG3() {
  const hits = grepFiles(['-rnE', "(tool: *'|callTool\\(\\s*'|mcp\\.call\\([^,]*, *')mcp__(theo|theo-context|claude_ai_Theo)|mcp\\.call\\(\\s*'(theo|theo-context)'",
    'ui', 'lib', 'scripts', 'agents', 'skills', 'commands', '--exclude-dir=node_modules', '--exclude-dir=tests']);
  return hits.length ? 'prints ' + hits.length + ': ' + hits.map((h) => h.split(':').slice(0, 2).join(':')).join(', ') : null;
}

// G4: decided in W0 (413-SPANS.md): the output must be a subset of the accepted dev tools.
const G4_ACCEPTED = ['scripts/build-brain-census.cjs', 'scripts/probe-brain-contract.cjs', 'ui/mindrian-workspace-mod/scripts/gate-probe.cjs'];
function legG4() {
  const first = grepFiles(['-rlE', 'BRAIN_URL|theo-mcp\\.onrender\\.com', 'lib', 'scripts', 'ui', 'bin', '--include=*.cjs', '--include=*.ts',
    '--include=*.tsx', '--exclude-dir=node_modules', '--exclude-dir=tests']);
  const out = first.filter((f) => /StreamableHTTPClientTransport|new Client\(/.test(read(f) || '')).filter((f) => f !== 'lib/core/brain-client.cjs');
  const extra = out.filter((f) => G4_ACCEPTED.indexOf(f) === -1);
  return extra.length ? 'direct Brain connection outside the accepted list: ' + extra.join(', ') : null;
}

// ===========================================================================
// hook group
// ===========================================================================
function switchTruePreload(dir) {
  const file = path.join(dir, 'switch-true-preload.cjs');
  fs.writeFileSync(file, [
    "'use strict';",
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "const Module = require('node:module');",
    'const DISP = ' + JSON.stringify(DISP) + ';',
    "const src = fs.readFileSync(DISP, 'utf8').replace('RUNTIME_BLOCKS = false', 'RUNTIME_BLOCKS = true');",
    'const m = new Module(DISP, null);',
    'm.filename = DISP;',
    'm.paths = Module._nodeModulePaths(path.dirname(DISP));',
    'm._compile(src, DISP);',
    'm.loaded = true;',
    'require.cache[DISP] = m;',
    '',
  ].join('\n'));
  return file;
}

function runHook(toolName, toolInput, preArgs) {
  const home = tmpDir('hook');
  const env = Object.assign({}, process.env, { HOME: home, USERPROFILE: home, MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9' });
  for (const k of ['CLAUDE_ACTIVE_ROOM', 'MINDRIAN_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_PART8_FORCE_OFF', 'PART8_FORCE_BRAIN_AVAILABLE']) delete env[k];
  const res = spawnSync(process.execPath, (preArgs || []).concat([HOOK]), {
    input: JSON.stringify({ tool_name: toolName, tool_input: toolInput }),
    env, encoding: 'utf8', timeout: 30000,
  });
  let lines = [];
  try { lines = fs.readFileSync(path.join(home, LOG_REL), 'utf8').split('\n').filter(Boolean); } catch (_e) { /* none */ }
  fs.rmSync(home, { recursive: true, force: true });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '', lines };
}

function proceededLeg(r, label) {
  const errs = [];
  if (r.status !== 0) errs.push(label + ' exit ' + r.status + ' (stderr ' + r.stderr.slice(0, 160) + ')');
  if (r.stderr.trim() !== '') errs.push(label + ' stderr not empty: ' + r.stderr.slice(0, 160));
  if (r.lines.length !== 1) errs.push(label + ' lines ' + JSON.stringify(r.lines));
  else if (!new RegExp('^' + ISO + ' hook brain_ask [a-z_]+ [a-z0-9_]+ [a-z0-9_]+ proceeded$').test(r.lines[0])) errs.push(label + ' line ' + r.lines[0]);
  return errs.length ? errs.join('; ') : null;
}

function legH1() { return proceededLeg(runHook(SHIM + 'brain_ask', { question: EMAIL_Q }), 'H1'); }

function legH1s() {
  const dir = tmpDir('pre');
  try {
    return proceededLeg(runHook(SHIM + 'brain_ask', { question: EMAIL_Q }, ['--require', switchTruePreload(dir)]), 'H1s');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function legH2() {
  const r = runHook(SHIM + 'brain_write', { cypher: 'CREATE (n)' });
  const errs = [];
  if (r.status !== 2) errs.push('exit ' + r.status);
  if (r.stderr.trim() !== WRITE_TEXT) errs.push('stderr ' + JSON.stringify(r.stderr.slice(0, 200)));
  if (r.lines.length !== 1 || !/ hook brain_write [a-z]+ write_blocked none refused$/.test(r.lines[0] || '')) errs.push('lines ' + JSON.stringify(r.lines));
  return errs.length ? errs.join('; ') : null;
}

// ===========================================================================
// room group (child process: temp HOME before any repo module loads)
// ===========================================================================
async function roomChild(ids) {
  const TMP_HOME = tmpDir('room-home');
  process.env.HOME = TMP_HOME;
  process.env.USERPROFILE = TMP_HOME;
  process.env.MINDRIAN_ROOMS_HOME = tmpDir('roomshome');
  process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
  for (const k of ['CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_MCP_FIRST', 'OPENALEX_API_KEY', 'OPENALEX_EMAIL', 'MOS_366_LIVE', 'MOS_366_THEO_REPLAY', 'ANTHROPIC_API_KEY']) delete process.env[k];
  const res = {};
  try { require('node:sqlite'); } catch (_e) {
    for (const id of ids) res[id] = { skip: 'node:sqlite unavailable' };
    return res;
  }
  const RP = path.join(ROOT, 'lib/core/research-planner');
  const { buildPerspectiveRoom } = require(path.join(ROOT, 'tests/helpers/fixture-366.cjs'));
  const Y = require(path.join(RP, 'pyramid.cjs'));
  const planMod = require(path.join(RP, 'plan.cjs'));
  const planner = require(path.join(RP, 'planner.cjs'));
  const auditLedger = require(path.join(RP, 'audit-ledger.cjs'));
  const recall = require(path.join(RP, 'perspectives/eureka-recall.cjs'));
  const canonRelease = require(path.join(RP, 'canon-release.cjs'));
  const canonTranslations = require(path.join(ROOT, 'lib/core/canon-translations.cjs'));
  const roomDbMod = require(path.join(ROOT, 'lib/core/room-db.cjs'));
  const { insertNode } = require(path.join(ROOT, 'lib/core/node-insert.cjs'));
  const { registerCoreTools } = require(path.join(ROOT, 'lib/mcp/register-core-tools.cjs'));
  const gateLedger = require(path.join(ROOT, 'lib/mcp/gate-ledger.cjs'));

  const root = tmpDir('room');
  const RS = 'Reverse Salient Analysis';
  const TERM1 = 'Bottleneck Hunt';
  const TERM2 = 'Zorp Method';
  const built = buildPerspectiveRoom(path.join(root, 'r1'));
  const roomDir = built.roomDir;
  const EU = built.planted.eureka;
  const db = roomDbMod.openRoomDb(roomDir);
  try {
    insertNode(db, 'pd/BH1', 'Artifact', JSON.stringify({ section: 'problem-definition', title: 'Where the venture is stuck', framework: TERM1, body: 'The slowest stage limits every other stage.' }), { source_path: 'test:413', epistemic_type: 'observation' });
    insertNode(db, 'pd/ZM1', 'Artifact', JSON.stringify({ section: 'problem-definition', title: 'A second stuck place', framework: TERM2, body: 'Another unmatched room word.' }), { source_path: 'test:413', epistemic_type: 'observation' });
  } finally { roomDbMod.closeRoomDb(db); }
  const rec = recall.runRecall(roomDir, { tag: '20261217T120000Z' });
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const samePair = (p, a, b) => !!p && ((p.a === a && p.b === b) || (p.a === b && p.b === a));
  function planWithPairA(aId) {
    const qs = clone(rec.question_set);
    const leaf = qs.leaves.filter((l) => l.pair && samePair(l.pair, EU[0], EU[1]))[0];
    if (!leaf) return null;
    leaf.pair = Object.assign({}, leaf.pair, { a: aId });
    return planner.buildPlan(roomDir, qs, {});
  }
  function writeRun(plan) {
    const leaf = plan.plan.leaves.filter((l) => l.pair && l.pair.perspective === 'eureka')[0];
    const v = {}; v[leaf.id] = 'settled';
    const rolled = Y.rollUp(plan.plan.pyramid, plan.plan.leaves, [], { verdictByLeaf: v });
    const opps = Y.opportunityCandidates(rolled.pyramid, rolled.leaves, [], {});
    const run = {
      schema: planMod.RUN_SCHEMA, run_id: plan.run_id, mode: 'quick', plan_hash: plan.plan_hash, trigger: 'navigator',
      started_at: '2026-12-17T12:00:00.000Z', finished_at: '2026-12-17T12:00:01.000Z', stop_reason: 'complete',
      queries: [], rows: [], dropped: {}, leaves: rolled.leaves, verdict: 'settled', answer_line: 'Replayed supported verdict.',
      pyramid: rolled.pyramid, perspective: plan.plan.perspective, governing_status: rolled.governing_status,
      unresolved_branches: rolled.unresolved_branches, opportunity_candidates: opps, contradictions: rolled.contradictions,
      escalation_offer: null, local_checks: [], filed: false,
    };
    const dir = path.join(roomDir, '.mindrian', 'research-runs', plan.run_id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify(run, null, 2));
    return run;
  }
  const plan1 = planWithPairA('pd/BH1');
  const plan2 = planWithPairA('pd/ZM1');
  if (!plan1 || !plan1.ok || !plan2 || !plan2.ok) {
    for (const id of ids) res[id] = 'fixture plans not built';
    return res;
  }
  const run1 = writeRun(plan1);
  const run2 = writeRun(plan2);
  const REPLAY = path.join(root, 'theo-replay.json');
  fs.writeFileSync(REPLAY, JSON.stringify({ schema: 'mos.theo-replay/1', responses: { [TERM1]: { canonical: RS, matched_via: 'alias', coverage: { status: 'complete', matched: 1, total: 149 } }, [TERM2]: {} } }));

  const captured = new Map();
  registerCoreTools({
    tool: (name, _d, _s, fn) => { captured.set(name, { handler: fn }); },
    registerTool: (name, cfg, fn) => { captured.set(name, { handler: fn }); },
  }, { fallbackRoomDir: roomDir, pluginRoot: ROOT, surface: 'desktop' });
  const parse = (raw) => { const t = raw && raw.content && raw.content[0] && raw.content[0].text; try { return JSON.parse(t); } catch (_e) { return { _unparsed: String(t).slice(0, 300) }; } };
  const basket = async (runId) => parse(await captured.get('research_run').handler({ op: 'basket', run_id: runId }, { sessionId: 'sess-413' }));
  const theoRows = () => auditLedger.readAudit(roomDir).filter((r) => r.provider === 'theo' && r.template_id === 'canon-translation');
  const disclosure = () => { try { return fs.readFileSync(path.join(TMP_HOME, LOG_REL), 'utf8').split('\n').filter(Boolean); } catch (_e) { return []; } };
  const ledgerSize = () => { try { return gateLedger._internal._ledger.size; } catch (_e) { return -1; } };
  const policyFile = path.join(roomDir, '.mindrian', 'egress-policy.json');
  const strings = (v, out) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const k of Object.keys(v)) strings(v[k], out); return out; };

  let b1 = null;
  let b1b = null;
  const legs = {
    R1: async () => {
      process.env.MOS_366_THEO_REPLAY = REPLAY;
      const g0 = ledgerSize();
      const d0 = disclosure().length;
      try { b1 = await basket(run1.run_id); } finally { delete process.env.MOS_366_THEO_REPLAY; }
      const rows = theoRows();
      const errs = [];
      if (!b1 || b1.ok !== true) return 'basket: ' + JSON.stringify(b1).slice(0, 300);
      if (!Array.isArray(b1.lookups)) errs.push('no lookups array');
      if ('release_offers' in b1) errs.push('release_offers still in the reply');
      if (rows.length < 1 || rows.length > 5) errs.push('audit rows ' + rows.length);
      if (Array.isArray(b1.lookups) && b1.lookups.length !== rows.length) errs.push('lookups ' + b1.lookups.length + ' != rows ' + rows.length);
      if (rows.some((r) => typeof r.part8_verdict !== 'string')) errs.push('a row has no part8_verdict');
      if (ledgerSize() !== g0 + 1) errs.push('gates minted ' + (ledgerSize() - g0) + ' (only the filing gate expected)');
      if (disclosure().length !== d0) errs.push('a disclosure line was written');
      return errs.length ? errs.join('; ') : null;
    },
    R1b: async () => {
      const n0 = theoRows().length;
      process.env.MOS_366_THEO_REPLAY = REPLAY;
      try { b1b = await basket(run1.run_id); } finally { delete process.env.MOS_366_THEO_REPLAY; }
      if (!b1b || b1b.ok !== true) return 'basket: ' + JSON.stringify(b1b).slice(0, 300);
      if (n0 === 0) return 'the first basket made no lookup';
      return theoRows().length === n0 ? null : 'second basket made ' + (theoRows().length - n0) + ' lookups';
    },
    R2b: async () => {
      const b = b1b || b1;
      if (!b) return 'no basket reply';
      const hit = strings(b, []).some((s) => /navigator/i.test(s) && /canon-confirm/.test(s));
      return hit ? null : 'no confirm next_step tells the host to ask the navigator before canon-confirm';
    },
    R1c: async () => {
      fs.mkdirSync(path.dirname(policyFile), { recursive: true });
      fs.writeFileSync(policyFile, JSON.stringify({ lines: { theo: false } }));
      const n0 = theoRows().length;
      let b = null;
      process.env.MOS_366_THEO_REPLAY = REPLAY;
      try { b = await basket(run2.run_id); } finally { delete process.env.MOS_366_THEO_REPLAY; try { fs.unlinkSync(policyFile); } catch (_e) { /* gone */ } }
      if (!b || b.ok !== true) return 'basket: ' + JSON.stringify(b).slice(0, 300);
      const errs = [];
      if (theoRows().length !== n0) errs.push('rows written with the line off');
      if (!Array.isArray(b.lookups) || b.lookups.length === 0 || b.lookups.some((l) => l.outcome !== 'egress_line_off' && l.reason !== 'egress_line_off')) errs.push('lookups ' + JSON.stringify(b.lookups));
      return errs.length ? errs.join('; ') : null;
    },
    R1d: async () => {
      if (typeof canonRelease.lookupTerms !== 'function') return 'lookupTerms is not exported';
      let calls = 0;
      const hang = (_tool, _args, opts) => { calls += 1; return new Promise((_ok, fail) => { const s = opts && opts.signal; if (s) s.addEventListener('abort', () => fail(new Error('aborted'))); }); };
      const t0 = Date.now();
      const out = await Promise.race([
        canonRelease.lookupTerms(roomDir, run2, plan2.plan, { transport: 'live', callTool: hang }),
        new Promise((ok) => setTimeout(() => ok('timeout'), 12000)),
      ]);
      const ms = Date.now() - t0;
      if (out === 'timeout') return 'lookupTerms did not return in 12000 ms';
      const errs = [];
      if (ms > 9000) errs.push('took ' + ms + ' ms');
      if (!Array.isArray(out) || out.length === 0) return 'result ' + JSON.stringify(out);
      if (out[0].outcome !== 'failed') errs.push('first term ' + out[0].outcome);
      if (out.slice(1).some((x) => x.outcome !== 'skipped')) errs.push('rest ' + JSON.stringify(out.slice(1)));
      const c0 = calls;
      await canonRelease.lookupTerms(roomDir, run2, plan2.plan, { transport: 'live', callTool: async () => { calls += 1; return {}; } });
      if (calls !== c0 + 1) errs.push('a later basket did not try the failed term again (calls ' + (calls - c0) + ')');
      return errs.length ? errs.join('; ') : null;
    },
    R2: async () => {
      const term = 'Zz Four Thirteen Word';
      const p = canonTranslations.proposeRow(roomDir, { term, canon_name: RS });
      if (!p.ok) return 'proposeRow ' + JSON.stringify(p);
      if (canonTranslations.readTranslations(roomDir).has(term)) return 'a PROPOSED row is used before confirm';
      const item = (canonRelease.confirmItemsFor(roomDir).filter((i) => i.term === term)[0] || {}).id;
      const no = canonRelease.confirmTranslation(roomDir, item, {});
      if (no.ok || no.reason !== 'approval_required') return 'without approval ' + JSON.stringify(no);
      const yes = canonRelease.confirmTranslation(roomDir, item, { approved_via: 'cli' });
      if (!yes.ok) return 'with approval ' + JSON.stringify(yes);
      return canonTranslations.readTranslations(roomDir).get(term) === RS ? null : 'not ratified';
    },
    R3: async () => {
      const env = Object.assign({}, process.env, { MOS_366_THEO_REPLAY: REPLAY, NODE_ENV: 'test' });
      const cli = path.join(ROOT, 'scripts', 'research-planner.cjs');
      const a = spawnSync(process.execPath, [cli, 'canon-release', run1.run_id, '--room', roomDir, '--item', 'canon_term:000000000000', '--approved-via', 'cli'], { env, encoding: 'utf8', timeout: 30000 });
      const b = spawnSync(process.execPath, [cli, 'basket', run2.run_id, '--room', roomDir], { env, encoding: 'utf8', timeout: 30000 });
      const errs = [];
      const aOut = (a.stdout || '') + (a.stderr || '');
      if (!/unknown/i.test(aOut)) errs.push('canon-release is still a verb: ' + aOut.slice(0, 160));
      if (!/"lookups"/.test(b.stdout || '')) errs.push('basket verb shows no lookups');
      return errs.length ? errs.join('; ') : null;
    },
  };
  for (const id of ['R1', 'R1b', 'R2b', 'R1c', 'R1d', 'R2', 'R3']) {
    if (ids.indexOf(id) === -1) continue;
    try { res[id] = await legs[id](); } catch (e) { res[id] = 'threw: ' + String(e && e.stack ? e.stack : e).slice(0, 300); }
  }
  return res;
}

// ===========================================================================
// mod group (child process: ESM, type stripping, a resolve hook for extensionless imports)
// ===========================================================================
async function modChild(ids) {
  const res = {};
  const Module = require('node:module');
  if (typeof Module.registerHooks !== 'function') {
    for (const id of ids) res[id] = { skip: 'module.registerHooks unavailable (node ' + process.version + ')' };
    return res;
  }
  Module.registerHooks({
    resolve(spec, ctx, next) {
      try { return next(spec, ctx); } catch (e) {
        if (spec.startsWith('.')) {
          for (const ext of ['.js', '.ts']) { try { return next(spec + ext, ctx); } catch (_e) { /* next */ } }
        }
        throw e;
      }
    },
  });
  const { pathToFileURL } = require('node:url');
  let advice = null;
  let lookup = null;
  try { advice = await import(pathToFileURL(path.join(ROOT, 'lib', 'mos-face', 'dist', 'advice.js')).href); } catch (e) { advice = { _err: String(e && e.message || e) }; }
  try { lookup = await import(pathToFileURL(path.join(ROOT, 'ui', 'mindrian-workspace-mod', 'src', 'pane', 'think', 'lookup.ts')).href); } catch (e) { lookup = { _err: String(e && e.message || e) }; }

  const H = { framework: 'Reverse Salient Analysis', problemType: 'Ill-Defined' };
  const ANSWER = { text: JSON.stringify({ next_gate: { options: [{ framework: 'Reverse Salient Analysis', commands: ['find-bottlenecks'] }] } }) };
  const ROWS = { text: JSON.stringify({ rows: [{ chapterId: 'ch07' }] }) };
  function engine(onAsk, onSearch) {
    const calls = [];
    const $ = {
      clock: { now: async () => 1 },
      tool: {
        call: async (req) => {
          calls.push(req);
          if (/brain_ask$/.test(req.tool)) return onAsk(req);
          return onSearch(req);
        },
      },
    };
    return { $, calls };
  }
  const asks = (calls) => calls.filter((c) => /brain_ask$/.test(c.tool));
  const searches = (calls) => calls.filter((c) => !/brain_ask$/.test(c.tool));
  const SEARCH_TOOL = SHIM + 'brain_search';
  const WORDS = 'the slowest stage of the pilot holds everything back';

  function needAdvice() { return advice && typeof advice.askTheo === 'function' ? null : 'face dist advice.js did not load: ' + (advice && advice._err); }

  const legs = {
    F1: async () => {
      const e = needAdvice(); if (e) return e;
      const { $, calls } = engine(async () => ({ deny: 'denied by the host' }), async () => ROWS);
      await advice.askTheo($, H, 1, [], '', []);
      const n = asks(calls).length;
      return n === 1 ? null : 'brain_ask calls ' + n + ' (' + asks(calls).map((c) => c.tool).join(', ') + ')';
    },
    F2a: async () => {
      const e = needAdvice(); if (e) return e;
      const { $, calls } = engine(async () => ANSWER, async () => ROWS);
      await advice.askTheo($, H, 1, [], WORDS, []);
      const s = searches(calls);
      if (s.length !== 1) return 'search calls ' + s.length;
      return s[0].tool === SEARCH_TOOL && s[0].query === WORDS ? null : 'search ' + JSON.stringify(s[0]);
    },
    F2b: async () => {
      const e = needAdvice(); if (e) return e;
      const off = { framework: 'Some Room Word', problemType: 'Ill-Defined' };
      const r1 = engine(async () => ANSWER, async () => ROWS);
      await advice.askTheo(r1.$, off, 1, [], '', []);
      const r2 = engine(async () => ANSWER, async () => ROWS);
      await advice.askTheo(r2.$, H, 1, [], '', []);
      const s2 = searches(r2.calls);
      const errs = [];
      if (searches(r1.calls).length !== 0) errs.push('a handle outside HANDLE_QUERIES was searched');
      if (s2.length !== 1 || s2[0].tool !== SEARCH_TOOL || s2[0].query !== H.framework) errs.push('words off search ' + JSON.stringify(s2));
      return errs.length ? errs.join('; ') : null;
    },
    F2d: async () => {
      const e = needAdvice(); if (e) return e;
      const { $, calls } = engine(async () => ANSWER, async () => ROWS);
      await advice.askTheo($, H, 1, [], '   '.trim(), []);
      const s = searches(calls);
      return s.length === 1 && s[0].tool === SEARCH_TOOL && s[0].query === H.framework ? null : 'empty excerpt search ' + JSON.stringify(s);
    },
    F2e: async () => {
      const e = needAdvice(); if (e) return e;
      const { $, calls } = engine(async () => { throw new Error('upstream failed'); }, async () => ROWS);
      const a = await advice.askTheo($, H, 1, [], WORDS, []);
      const s = searches(calls);
      const errs = [];
      if (s.length !== 1 || s[0].tool !== SEARCH_TOOL || s[0].query !== WORDS) errs.push('search ' + JSON.stringify(s));
      if (!a || !a.delivery || a.delivery.kind !== 'sent') errs.push('delivery ' + JSON.stringify(a && a.delivery));
      return errs.length ? errs.join('; ') : null;
    },
    S1: async () => {
      const e = needAdvice(); if (e) return e;
      const file = path.join(ROOT, 'tests', 'fixtures', '413', 'brain-search-reply.json');
      if (!fs.existsSync(file)) return 'tests/fixtures/413/brain-search-reply.json is not recorded yet';
      const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
      const raw = rec && rec.reply !== undefined ? rec.reply : rec;
      const text = raw && Array.isArray(raw.content) && raw.content[0] && typeof raw.content[0].text === 'string' ? raw.content[0].text : JSON.stringify(raw);
      let rows = [];
      try { const p = JSON.parse(text.slice(text.indexOf('{'))); rows = Array.isArray(p.rows) ? p.rows : (typeof p.text === 'string' ? (JSON.parse(p.text).rows || []) : []); } catch (_e) { rows = []; }
      // The recorded reply, then 2 synthesized variants (labelled): {text: <json>} and a reply with egress_disclosure.
      const variants = [
        ['recorded', { text }],
        ['synthesized text', { text: JSON.stringify({ text: JSON.stringify({ rows }) }) }],
        ['synthesized egress_disclosure', { text: JSON.stringify({ rows, egress_disclosure: { verdict: 'block', disposition: 'proceeded' } }) }],
      ];
      const errs = [];
      for (const [label, value] of variants) {
        const { $ } = engine(async () => ANSWER, async () => value);
        const a = await advice.askTheo($, H, 1, [], '', []);
        if (!a || a.note !== 'chosen from the framework') errs.push(label + ': no pick (' + JSON.stringify(a && a.note) + ')');
      }
      return errs.length ? errs.join('; ') : null;
    },
    W1: async () => {
      const t = read('ui/mindrian-workspace-mod/src/registrars/pane.tsx') || '';
      const errs = [];
      if (!/\$\.mcp\.call\(BRAIN_SERVER, 'brain_ask', \{ question: handle, method_view: \{ name: handle, depth: 'next_step' \} \}\)/.test(t)) errs.push('the closure does not call brain_ask with {question, method_view}');
      if (/framework_techniques/.test(t)) errs.push('the closure still names framework_techniques');
      return errs.length ? errs.join('; ') : null;
    },
    W2: async () => {
      if (!lookup || typeof lookup.isHandleShape !== 'function') return 'lookup.ts exports no isHandleShape: ' + (lookup && lookup._err || '');
      const errs = [];
      if (lookup.isHandleShape('Reverse Salient') !== true) errs.push('a rough name is refused');
      for (const bad of ['a\nb', '', 5, null, 'x'.repeat(129), 'jane@example.com']) if (lookup.isHandleShape(bad) !== false) errs.push('accepted ' + JSON.stringify(bad));
      const t = read('ui/mindrian-workspace-mod/src/registrars/pane.tsx') || '';
      if (!t.includes("if (!isHandleShape(handle)) return { kind: 'refused' }")) errs.push('the closure does not refuse a name outside HANDLE_SHAPE');
      return errs.length ? errs.join('; ') : null;
    },
    W3: async () => {
      if (!lookup || typeof lookup.guidanceFromReply !== 'function') return 'lookup.ts exports no guidanceFromReply: ' + (lookup && lookup._err || '');
      const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', '413', 'method-context-replies.json'), 'utf8'));
      const errs = [];
      for (const k of ['served', 'unknown_name', 'unavailable', 'no_pin']) {
        const say = JSON.parse(fx[k].content[0].text).method_context.say;
        const got = lookup.guidanceFromReply(fx[k]);
        if (!got || got.kind !== 'ok' || got.text !== say.join('\n')) errs.push(k + ' ' + JSON.stringify(got));
      }
      const bad = lookup.guidanceFromReply(fx.error);
      if (!bad || bad.kind !== 'failed') errs.push('error ' + JSON.stringify(bad));
      for (const k of ['isCanonicalHandle', 'inCanon', 'parseCanon', 'textFromReply']) if (k in lookup) errs.push('lookup.ts still exports ' + k);
      if (fs.existsSync(path.join(ROOT, 'ui', 'mindrian-workspace-mod', 'assets', 'framework-names.json'))) errs.push('assets/framework-names.json exists');
      const failText = "Couldn't look that up right now.";
      const src = ['ui/mindrian-workspace-mod/src/pane/think/help-actions.tsx', 'ui/mindrian-workspace-mod/src/pane/bodies/think.tsx', 'ui/mindrian-workspace-mod/src/pane/think/help-model.ts'].map(read).join('\n');
      if (!src.includes(failText)) errs.push('the one failed string is not shown');
      return errs.length ? errs.join('; ') : null;
    },
    W4: async () => {
      const t = read('tests/test-369.26-part8.cjs') || '';
      const errs = [];
      if (!t.includes('isHandleShape(')) errs.push('test-369.26-part8 does not pin isHandleShape(');
      if (!t.includes('method_view')) errs.push('test-369.26-part8 CALL_LITERAL has no method_view');
      if (/isCanonicalHandle/.test(t)) errs.push('test-369.26-part8 still names isCanonicalHandle');
      return errs.length ? errs.join('; ') : null;
    },
  };
  for (const id of ids) {
    try { res[id] = await legs[id](); } catch (e) { res[id] = 'threw: ' + String(e && e.stack ? e.stack : e).slice(0, 300); }
  }
  return res;
}

// ===========================================================================
// the leg table
// ===========================================================================
const LEGS = [
  ['M1', 'W1a', 'main', legM1], ['M2', 'W1a', 'main', legM2], ['CG1', 'W1a', 'main', legCG1],
  ['T1', 'W1b', 'main', legT1],
  ['H1', 'W1c', 'hook', legH1], ['H1s', 'W1c', 'hook', legH1s], ['H2', 'W1c', 'hook', legH2], ['H3', 'W1c', 'main', legH3],
  ['N1', 'W1d', 'main', legN1], ['N2', 'W1d', 'main', legN2],
  ['R1', 'W2c', 'room'], ['R1b', 'W2c', 'room'], ['R1c', 'W2c', 'room'], ['R1d', 'W2c', 'room'], ['R2', 'W2c', 'room'], ['R2b', 'W2c', 'room'], ['R3', 'W2c', 'room'],
  ['S2', 'W2d', 'main', legS2],
  ['E1', 'W2e', 'main', legE1],
  ['S1', 'W3a', 'mod'], ['F1', 'W3a', 'mod'], ['F2a', 'W3a', 'mod'], ['F2b', 'W3a', 'mod'], ['F2d', 'W3a', 'mod'], ['F2e', 'W3a', 'mod'],
  ['W1', 'W3b', 'mod'], ['W2', 'W3b', 'mod'], ['W3', 'W3b', 'mod'], ['W4', 'W3b', 'mod'],
  ['G2', 'W4', 'main', legG2], ['G3', 'W4', 'main', legG3], ['G4', 'W4', 'main', legG4],
].map(([id, wave, group, fn]) => ({ id, wave, group, fn }));

function runChild(group, ids) {
  const r = spawnSync(process.execPath, [SELF, '--child', group, ids.join(',')], {
    encoding: 'utf8', timeout: 180000, env: Object.assign({}, process.env, { NODE_ENV: 'test' }), maxBuffer: 16 * 1024 * 1024,
  });
  const line = (r.stdout || '').split('\n').filter((l) => l.startsWith('@@413 ')).pop();
  if (!line) {
    const why = 'child ' + group + ' gave no result (exit ' + r.status + '): ' + String(r.stderr || '').slice(-300);
    return Object.fromEntries(ids.map((id) => [id, why]));
  }
  return JSON.parse(line.slice(6));
}

async function runLegs(legs) {
  const out = {};
  for (const l of legs.filter((x) => x.group === 'main' || x.group === 'hook')) {
    try { out[l.id] = l.fn(); } catch (e) { out[l.id] = 'threw: ' + String(e && e.stack ? e.stack : e).slice(0, 300); }
  }
  for (const group of ['room', 'mod']) {
    const ids = legs.filter((x) => x.group === group).map((x) => x.id);
    if (ids.length) Object.assign(out, runChild(group, ids));
  }
  return out;
}

function stateOf(v) {
  if (v === null || v === undefined) return 'green';
  if (typeof v === 'object' && v.skip) return 'skip';
  return 'red';
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv[0] === '--child') {
    const ids = String(argv[2] || '').split(',').filter(Boolean);
    const res = argv[1] === 'room' ? await roomChild(ids) : await modChild(ids);
    process.stdout.write('@@413 ' + JSON.stringify(res) + '\n');
    process.exit(0);
  }
  let mode = 'pending';
  let arg = 'W1a';
  if (argv[0] === '--wave' || argv[0] === '--pending' || argv[0] === '--leg') { mode = argv[0].slice(2); arg = argv[1]; }
  else if (argv[0] === '--strict') mode = 'strict';
  else if (argv[0] === '--expect-w0' || argv.length === 0) { mode = 'pending'; arg = 'W1a'; }
  else { process.stderr.write('usage: --wave <id> | --pending <id> | --expect-w0 | --strict | --leg <ID>\n'); process.exit(2); }
  if ((mode === 'wave' || mode === 'pending') && WAVES.indexOf(arg) === -1) { process.stderr.write('unknown wave ' + arg + '\n'); process.exit(2); }

  let legs;
  if (mode === 'wave') legs = LEGS.filter((l) => l.wave === arg);
  else if (mode === 'pending') legs = LEGS.filter((l) => WAVES.indexOf(l.wave) >= WAVES.indexOf(arg));
  else if (mode === 'leg') legs = LEGS.filter((l) => l.id === arg);
  else legs = LEGS.slice();
  if (legs.length === 0) { process.stderr.write('no legs selected\n'); process.exit(2); }

  const res = await runLegs(legs);
  let bad = 0;
  let skipped = 0;
  for (const l of legs) {
    const st = stateOf(res[l.id]);
    const want = EXPECTED_STATE[l.id];
    let ok;
    if (mode === 'pending') ok = st === want || (st === 'skip' && want === 'red');
    else ok = st === 'green';
    if (st === 'skip') skipped += 1;
    const why = st === 'green' ? '' : ' (' + (typeof res[l.id] === 'object' && res[l.id] ? res[l.id].skip : res[l.id]) + ')';
    process.stdout.write((ok ? '  ok   ' : '  FAIL ') + l.id + ' [' + l.wave + '] ' + st + (mode === 'pending' ? ' expected ' + want : '') + why + '\n');
    if (!ok && st !== 'skip') bad += 1;
  }
  const label = mode + (arg && mode !== 'strict' ? ' ' + arg : '');
  if (bad > 0) { process.stdout.write('test-413-one-route ' + label + ': ' + bad + ' failed\n'); process.exit(1); }
  if (skipped > 0 && mode !== 'pending') { process.stdout.write('test-413-one-route ' + label + ': ENV GAP, ' + skipped + ' skipped\n'); process.exit(77); }
  process.stdout.write('test-413-one-route ' + label + ': ' + legs.length + ' legs as expected\n');
  process.exit(0);
}

if (require.main === module) {
  // The main group never writes to the real home: classify and the requires stay in a temp HOME.
  if (process.argv[2] !== '--child') {
    const home = tmpDir('main-home');
    process.env.HOME = home;
    process.env.USERPROFILE = home;
    process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
    for (const k of ['CLAUDE_ACTIVE_ROOM', 'MINDRIAN_ROOM', 'CLAUDE_CODE_SESSION_ID']) delete process.env[k];
  }
  main().catch((e) => { process.stderr.write(String(e && e.stack ? e.stack : e) + '\n'); process.exit(1); });
}

module.exports = { EXPECTED_STATE, WAVES, LEGS };
