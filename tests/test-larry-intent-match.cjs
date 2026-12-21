'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const partIndex = process.argv.indexOf('--part');
const part = partIndex >= 0 ? (process.argv[partIndex + 1] || 'all') : 'all';
const dev = require('./fixtures/406/intent-match/dev.json');
const vocabulary = require('../data/job-vocabulary.json');
const legacyStop = new Set(['a','an','the','of','to','in','on','at','and','or','but','is','are','was','were','be','been']);
function legacyTokenize(text) {
  if (!text || typeof text !== 'string') return [];
  const lowered = text.toLowerCase();
  const rough = lowered.split(/[^a-z0-9]+/);
  const out = [];
  for (const t of rough) { if (!t || t.length < 2 || legacyStop.has(t)) continue; out.push(t); }
  return out;
}
function assertShape(result) {
  assert.deepEqual(Object.keys(result), ['ids', 'reason_tokens']);
  assert.ok(Array.isArray(result.ids)); assert.ok(Array.isArray(result.reason_tokens));
  assert.ok(result.ids.length <= 3); result.ids.forEach(id => assert.ok(vocabulary.ids.includes(id)));
}
function percentile(values, p) { const s = [...values].sort((a,b)=>a-b); return s[Math.min(s.length-1, Math.ceil(p*s.length)-1)]; }
function binomialTail(n, k, p) {
  if (k <= 0) return 1;
  if (k > n) return 0;
  let term = Math.pow(1 - p, n);
  let sum = 0;
  for (let x = 0; x <= n; x++) {
    if (x >= k) sum += term;
    if (x < n) term *= ((n - x) / (x + 1)) * (p / (1 - p));
  }
  return sum;
}
function lowerBound(k, n) {
  if (k === 0 || n === 0) return 0;
  let lo = 0, hi = 1;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (binomialTail(n, k, mid) < 0.05) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
function runMatcher() {
  const sw = require('../lib/core/intent/stop-words.cjs');
  assert.deepEqual([...sw.STOP_WORDS], [...legacyStop]);
  for (const row of [...dev.match_rows, ...dev.no_match_rows]) assert.deepEqual(sw.tokenize(row.text), legacyTokenize(row.text));
  const source = fs.readFileSync(path.join(root, 'scripts/intent-classifier.cjs'), 'utf8');
  assert.match(source, /require\(['"]\.\.\/lib\/core\/intent\/stop-words\.cjs['"]\)/);
  assert.doesNotMatch(source, /const STOP_WORDS = new Set\(/); assert.doesNotMatch(source, /function tokenize\(/);
  const matcher = require('../lib/core/intent/job-match.cjs');
  assert.equal(Number(lowerBound(45, 50).toFixed(3)), 0.801);
  assert.equal(Number(lowerBound(24, 25).toFixed(3)), 0.824);
  assert.equal(matcher.matchEnabled({MINDRIAN_INTENT_MATCH:'on'}), true);
  const previous = process.env.MINDRIAN_INTENT_MATCH;
  for (const value of [undefined, '', 'off', 'ON', '1', 'true']) {
    if (value === undefined) delete process.env.MINDRIAN_INTENT_MATCH; else process.env.MINDRIAN_INTENT_MATCH = value;
    assert.deepEqual(matcher.matchJobs('compare options'), {ids:[], reason_tokens:[]});
    const env = {}; if (value !== undefined) env.MINDRIAN_INTENT_MATCH = value;
    assert.deepEqual(matcher.matchJobs('compare options', {env}), {ids:[], reason_tokens:[]});
  }
  const examples = dev.match_rows.map(r=>r.text);
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  for (const msg of examples) {
    const res = matcher.matchJobs(msg);
    assertShape(res);
    assert.deepEqual(matcher.matchJobs(msg, {turns:['totally unrelated prior turn']}), res);
    assert.deepEqual(matcher.matchJobs(msg, {deadlineMs:0}), {ids:[], reason_tokens:[]});
    assert.deepEqual(matcher.matchJobs(msg, {deadlineMs:-1}), {ids:[], reason_tokens:[]});
  }
  const oneGoal = 'test whether people want this';
  assert.ok(matcher.matchJobs(oneGoal).ids.length > 1);
  const scoped = matcher.matchJobs(oneGoal, {requireFloorForEach:true});
  assert.deepEqual(scoped.ids, ['validate-idea']);
  assert.deepEqual(scoped.moveJobIds, matcher.matchJobs(oneGoal).ids);
  const noText = matcher.matchJobs(null); assertShape(noText); assert.deepEqual(noText.ids, []);
  if (previous === undefined) delete process.env.MINDRIAN_INTENT_MATCH; else process.env.MINDRIAN_INTENT_MATCH = previous;
  const all = [...dev.match_rows, ...dev.no_match_rows];
  const got = all.map(r => ({row:r, scored:matcher.scoreJobs(r.text)}));
  const nNo = dev.no_match_rows.length, allowed = Math.floor(nNo / 10);
  const falseRank = got.filter(x=>x.row.expected_job == null && x.scored[0] && x.scored[0].score > 0).map(x=>x.scored[0].score).sort((a,b)=>a-b);
  const floor = falseRank.length > allowed ? Math.ceil((falseRank[falseRank.length-allowed-1] + 0.000000001) * 1000) / 1000 : 0;
  const selected = got.map(x=>({row:x.row, scores:x.scored, offered: x.scored.length && x.scored[0].score >= floor ? x.scored.filter(y=>y.score>0).slice(0,3) : []}));
  const matches = selected.filter(x=>x.row.expected_job != null);
  const top1 = matches.filter(x=>x.offered[0]?.id===x.row.expected_job).length;
  const top3 = matches.filter(x=>x.offered.some(y=>y.id===x.row.expected_job)).length;
  const falseOffers = selected.filter(x=>x.row.expected_job == null && x.offered.length);
  assert.ok(falseOffers.length <= allowed, `false offers ${falseOffers.length} exceed allowed ${allowed}`);
  assert.equal(matcher.INTENT_MATCH_FLOOR, floor, 'frozen floor must equal the development sweep');
  const common = new Set(['want','help','how','need','can','you','know','do','me','my','it','this','with','for','what','i']);
  const commonOnly = falseOffers.filter(x=>x.offered[0] && matcher.scoreJobs(x.row.text)[0] && matcher.scoreJobs(x.row.text)[0].shared_tokens.length && matcher.scoreJobs(x.row.text)[0].shared_tokens.every(t=>common.has(t))).length;
  console.log(`M7 dev: top1=${top1}/${matches.length} top3=${top3}/${matches.length} false_offers=${falseOffers.length}/${nNo} common_only=${commonOnly} floor=${Number(floor.toFixed(3))}`);
  const match = require('../lib/core/intent/job-match.cjs');
  const warm = [];
  const onEnv = { MINDRIAN_INTENT_MATCH: 'on' };
  assert.ok(match.matchJobs(examples[0], { env: onEnv }).ids.length >= 0);
  for(let i=0;i<200;i++){const t=process.hrtime.bigint(); match.matchJobs(examples[i%examples.length], { env: onEnv }); warm.push(Number(process.hrtime.bigint()-t)/1e6);}
  const coldCode = `process.env.MINDRIAN_INTENT_MATCH='on';const t=process.hrtime.bigint();const m=require(${JSON.stringify(path.join(root,'lib/core/intent/job-match.cjs'))});const d=require(${JSON.stringify(path.join(root,'tests/fixtures/406/intent-match/dev.json'))});m.matchJobs(d.match_rows[0].text);console.log(Number(process.hrtime.bigint()-t)/1e6)`;
  const coldRun=spawnSync(process.execPath,['-e',coldCode],{encoding:'utf8'}); assert.equal(coldRun.status,0,coldRun.stderr);
  const cold=Number(coldRun.stdout.trim());
  const warmP95=percentile(warm.slice(1),.95), coldIncluded=percentile([cold,...warm.slice(1)],.95);
  assert.ok(warmP95<=100 && coldIncluded<=100,`p95 exceeded: ${warmP95}, ${coldIncluded}`);
  console.log(`M8 match p95 ms: warm=${warmP95.toFixed(3)} cold_included=${coldIncluded.toFixed(3)} node=${process.version}`);
}
function runReaders() {
  const NM = require('../lib/core/feyminto/next-move.cjs');
  const engine = require('../lib/core/navigation-engine.cjs');
  const offer = require('../lib/core/navigation-engine-offer.cjs');
  const matcher = require('../lib/core/intent/job-match.cjs');
  assert.equal(typeof NM.filterMethodCandidatesForProblemType, 'function', 'type lookup export missing');
  assert.equal(typeof engine.decide, 'function');
  assert.equal(typeof offer.selectorIds, 'function');
  assert.equal(typeof matcher.matchEnabled, 'function');
  const types = require('../data/method-problem-types.json');
  assert.equal(types.schema, 'method-problem-types/1');
  assert.equal(types.status, 'provisional');
  for (const [id, row] of Object.entries(types.rows)) {
    assert.ok(id.startsWith('/mos:'));
    assert.ok(Array.isArray(row.problem_types));
    for (const type of row.problem_types) assert.ok(['UnDefined','IllDefined','WellDefined','Wicked'].includes(type));
  }
  const before = [
    { id: '/mos:discover' }, { id: '/mos:build-knowledge' }, { id: '/mos:unmapped-wildcard' },
  ];
  const narrowed = NM.filterMethodCandidatesForProblemType([{ source: 'x', items: before }], 'Ill-Defined');
  assert.ok(narrowed[0].items.some((x) => x.id === '/mos:unmapped-wildcard'));
  assert.ok(narrowed[0].items.length > 0 && narrowed[0].items.length < before.length);
  const fallback = NM.filterMethodCandidatesForProblemType([{ source: 'x', items: [{ id: '/mos:discover' }] }], 'Wicked');
  assert.deepEqual(fallback[0].items, [{ id: '/mos:discover' }]);
  const prior = process.env.MINDRIAN_INTENT_MATCH;
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  const ids = ['explore', 'find-problem', 'compare-options'];
  const pool = NM.buildIntentLedgerPool(ids, null);
  const direct = []; const seen = new Set();
  for (const id of ids) {
    const tiers = require('../lib/core/section-ruling-candidates.cjs').buildLedgerCandidates({ jobId: id });
    for (const tier of (tiers || [])) for (const item of (tier.items || [])) {
      if (!seen.has(item.id)) { seen.add(item.id); direct.push(item); }
    }
  }
  assert.deepEqual(pool && pool[0] && pool[0].items, direct.slice(0, 3));
  assert.ok(!pool || pool[0].items.length <= 3);
  assert.deepEqual(offer.selectorIds({ tierCandidatesSource: 'intent_match', tierCandidates: pool }), pool && pool[0] ? pool[0].items.map((x) => x.id) : null);
  assert.equal(engine.selectorChainHold({ tierCandidatesSource: 'intent_match', tierCandidates: [{ items: [{ id: '/mos:one' }] }] }, '/mos:two'), 'other_command');
  const hook = require('../scripts/intent-classifier.cjs');
  const sample = dev.match_rows.find((row) => {
    const m = matcher.matchJobs(row.text);
    return m.ids.length && NM.buildIntentLedgerPool(m.ids, null)?.[0]?.items?.length;
  });
  assert.ok(sample, 'development row with runnable matched ledger pool');
  const sampleIds = matcher.matchJobs(sample.text).ids;
  const decisionCtx = { intentMatchIds: sampleIds, intentRoomBound: false, goalJobId: 'audit-room', surface: 'cli', operator: 'DECISION_GATE', jtbd: 'audit-room', sectionPath: 'problem-definition', quadruple: { reasoning: { governing_thought: 'Fixture thought', is_stale: false } }, brainAvailable: false, roomState: {} };
  const decision = engine.decide({}, decisionCtx);
  const selectorCommand = decision.decision_trace.selector_next_move && decision.decision_trace.selector_next_move.command;
  assert.equal(decisionCtx.tierCandidatesSource, 'intent_match');
  assert.equal(selectorCommand, decisionCtx.tierCandidates[0].items[0].id);
  assert.equal(decision.offer_next_step && decision.offer_next_step.command, selectorCommand);
  const rendered = hook.formatEngineDecisionBlock(decision, null, null);
  assert.ok(rendered.includes('next_move: ' + selectorCommand));
  const lineInput = { decision_trace: { selector_next_move: { command: null, job_id: 'audit-room' } }, offer_next_step: null };
  assert.ok(!hook.formatEngineDecisionBlock(lineInput, null, null).includes('none for goal job'));
  delete process.env.MINDRIAN_INTENT_MATCH;
  assert.ok(hook.formatEngineDecisionBlock(lineInput, null, null).includes('none for goal job'));
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  const emptyOn = engine.decide({}, { intentMatchIds: [], intentRoomBound: false, surface: 'cli' });
  delete process.env.MINDRIAN_INTENT_MATCH;
  const emptyOff = engine.decide({}, { surface: 'cli' });
  const withoutTiming = (d) => {
    const copy = JSON.parse(JSON.stringify(d));
    const clean = (v) => {
      if (!v || typeof v !== 'object') return;
      for (const key of Object.keys(v)) { if (/_ms$/.test(key)) delete v[key]; else clean(v[key]); }
    };
    clean(copy);
    if (copy.decision_trace) delete copy.decision_trace._meta;
    return copy;
  };
  assert.deepEqual(withoutTiming(emptyOn), withoutTiming(emptyOff));
  assert.equal(emptyOn.decision_trace.selector_next_move, null);
  const offWithIdsCtx = { intentMatchIds: sampleIds, intentRoomBound: false, goalJobId: 'audit-room', surface: 'cli', operator: 'DECISION_GATE', jtbd: 'audit-room', sectionPath: 'problem-definition', quadruple: { reasoning: { governing_thought: 'Fixture thought', is_stale: false } }, brainAvailable: false, roomState: {} };
  const offWithoutIdsCtx = { goalJobId: 'audit-room', surface: 'cli', operator: 'DECISION_GATE', jtbd: 'audit-room', sectionPath: 'problem-definition', quadruple: { reasoning: { governing_thought: 'Fixture thought', is_stale: false } }, brainAvailable: false, roomState: {} };
  const offWithIds = engine.decide({}, offWithIdsCtx);
  const offWithoutIds = engine.decide({}, offWithoutIdsCtx);
  assert.notEqual(offWithIdsCtx.tierCandidatesSource, 'intent_match');
  assert.deepEqual(withoutTiming(offWithIds), withoutTiming(offWithoutIds));
  assert.equal(hook.formatEngineDecisionBlock(offWithIds, null, null), hook.formatEngineDecisionBlock(offWithoutIds, null, null));
  const sensorsSource = fs.readFileSync(path.join(root, 'lib/mcp/tools/sensors.cjs'), 'utf8');
  assert.match(sensorsSource, /matchJobs\(user_text, \{ requireFloorForEach: true \}\)/);
  assert.match(sensorsSource, /resolveNextMoveCore\(sessionId, roomDir, section, opts\)/);
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  const H = require('./helpers/isolated-home-36925.cjs');
  const iso = H.mkIsolatedHome('406-intent-r2');
  const scratchRoom = path.join(iso.roomsHome, 'r2-room');
  fs.cpSync(path.join(root, 'tests/fixtures/272/room'), scratchRoom, { recursive: true });
  const sectionMove = NM.nextMoveForSection({ roomDir: scratchRoom, sectionDir: path.join(scratchRoom, 'problem-definition'), surface: 'cli', jobIds: sampleIds });
  assert.ok(sectionMove && sectionMove.job && sectionMove.job.id === sampleIds[0], 'R1 uses the first matched job id');
  const r3Context = { intentMatchIds: sampleIds, intentRoomBound: true, roomDir: scratchRoom, section: 'problem-definition', surface: 'cli' };
  engine.decide({}, r3Context);
  assert.equal(r3Context.tierCandidatesSource, 'intent_match', 'R3 uses the matched section selector');
  assert.equal(r3Context.intentMatchJobId, sampleIds[0]);
  const brief = require('../lib/core/feyminto/brief.cjs');
  const briefInput = { roomDir: scratchRoom, sectionPath: path.join(scratchRoom, 'problem-definition'), identity: { name: 'Fixture Larry' }, now: () => '2026-01-01T00:00:00.000Z' };
  const briefOn = brief.renderBrief(briefInput);
  delete process.env.MINDRIAN_INTENT_MATCH;
  const briefOff = brief.renderBrief(briefInput);
  assert.equal(briefOn, briefOff, 'brief output is independent of the intent switch');
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  const goalPick = NM.nextMoveForGoalJob({ roomDir: scratchRoom, jobId: 'compare-options', jobIds: ['compare-options'] });
  assert.ok(goalPick && goalPick.next_move && goalPick.next_move.primary, 'R2 explicit matched job runs without a stored goal');
  assert.equal(goalPick.job_id, 'compare-options');
  assert.doesNotMatch(NM.buildIntentLedgerPool.toString(), /roomDir|resolveSelectionJob/);
  const cache = require('../lib/statusline/next-move-cache.cjs');
  const cuePath = (sid) => path.join(process.env.HOME, '.mindrian', 'next-move', sid + '.json');
  const sid = 'p5-cue-r7';
  const cueDecision = { decision_trace: { selector_next_move: { command: selectorCommand, job_when: 'fixture', job_id: sampleIds[0] } }, offer_next_step: { command: '/mos:other', jtbd: 'other' } };
  assert.equal(cache.persistFromDecision(cueDecision, { sessionId: sid }), true);
  assert.equal(JSON.parse(fs.readFileSync(cuePath(sid), 'utf8')).command, selectorCommand);
  const fallbackSid = 'p5-cue-fallback';
  const fallbackDecision = { decision_trace: { selector_next_move: { command: null, job_id: sampleIds[0] } }, offer_next_step: { command: '/mos:other', jtbd: 'other' } };
  assert.equal(cache.persistFromDecision(fallbackDecision, { sessionId: fallbackSid }), true);
  assert.equal(JSON.parse(fs.readFileSync(cuePath(fallbackSid), 'utf8')).command, '/mos:other');
  const defaultSid = 'p5-cue-default';
  assert.equal(cache.persistFromDecision({ decision_trace: { selector_next_move: null }, offer_next_step: null }, { sessionId: defaultSid }), true);
  assert.equal(cache.readNextMove({ sessionId: defaultSid }), 'set a goal job');
  delete process.env.MINDRIAN_INTENT_MATCH;
  assert.equal(offer.selectorIds({ tierCandidatesSource: 'intent_match', tierCandidates: pool }), null);
  assert.equal(engine.selectorChainHold({ tierCandidatesSource: 'intent_match', tierCandidates: [{ items: [{ id: '/mos:one' }] }] }, '/mos:two'), null);
  if (prior !== undefined) process.env.MINDRIAN_INTENT_MATCH = prior;
  const matchMs = []; const poolMs = [];
  for (let i = 0; i < 200; i++) {
    let t = process.hrtime.bigint(); matcher.matchJobs(dev.match_rows[i % dev.match_rows.length].text, { env: { MINDRIAN_INTENT_MATCH: 'on' } }); matchMs.push(Number(process.hrtime.bigint() - t) / 1e6);
    t = process.hrtime.bigint(); NM.buildIntentLedgerPool(ids, null); poolMs.push(Number(process.hrtime.bigint() - t) / 1e6);
  }
  const mp95 = percentile(matchMs.slice(1), .95), mpCold = percentile(matchMs, .95);
  const pp95 = percentile(poolMs.slice(1), .95), ppCold = percentile(poolMs, .95);
  console.log(`R14 pool p95 ms: warm=${pp95.toFixed(3)} cold_included=${ppCold.toFixed(3)}`);
  assert.ok(mp95 + pp95 <= 100 && mpCold + ppCold <= 100, `combined p95 exceeded: ${mp95 + pp95}, ${mpCold + ppCold}`);
  const sectionTimes = []; const goalTimes = [];
  for (let i = 0; i < 200; i++) {
    let t = process.hrtime.bigint(); NM.nextMoveForSection({ roomDir: scratchRoom, sectionDir: path.join(scratchRoom, 'problem-definition'), surface: 'cli', jobIds: ids }); sectionTimes.push(Number(process.hrtime.bigint() - t) / 1e6);
    t = process.hrtime.bigint(); NM.nextMoveForGoalJob({ roomDir: scratchRoom, jobId: ids[0], jobIds: ids }); goalTimes.push(Number(process.hrtime.bigint() - t) / 1e6);
  }
  const sWarm = percentile(sectionTimes.slice(1), .95), sCold = percentile(sectionTimes, .95);
  const gWarm = percentile(goalTimes.slice(1), .95), gCold = percentile(goalTimes, .95);
  console.log(`R14b bound pool p95 ms: section warm=${sWarm.toFixed(3)} cold_included=${sCold.toFixed(3)}; goal warm=${gWarm.toFixed(3)} cold_included=${gCold.toFixed(3)}`);
  assert.ok(mp95 + Math.max(sWarm, gWarm) <= 100 && mpCold + Math.max(sCold, gCold) <= 100, 'match plus bound pool p95 exceeded 100 ms');
  console.log('ok readers: type lookup data shape');
}
function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(p));
    else { try { out.push(fs.readFileSync(p)); } catch (_e) {} }
  }
  return out;
}
async function runEgress() {
  const marker = 'zqxmarker';
  const matcher = require('../lib/core/intent/job-match.cjs');
  const tokenize = require('../lib/core/intent/stop-words.cjs').tokenize;
  const engine = require('../lib/core/navigation-engine.cjs');
  const H = require('./helpers/isolated-home-36925.cjs');
  const iso = H.mkIsolatedHome('406-intent-egress');
  const prior = process.env.MINDRIAN_INTENT_MATCH;
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  const rows = dev.match_rows.slice(0, 5);
  assert.equal(rows.length, 5);
  const vocabText = JSON.stringify(vocabulary.jobs || vocabulary);
  for (const row of rows) {
    const msg = `${row.text} ${marker}`;
    const ids = matcher.matchJobs(row.text).ids;
    const ctx = { intentMatchIds: ids, intentRoomBound: false, surface: 'cli', operator: 'DECISION_GATE', sectionPath: 'problem-definition', brainAvailable: false, roomState: {} };
    const decision = engine.decide({ user_message: msg, message: msg, text: msg }, ctx);
    const serialized = JSON.stringify({ decision, trace: decision.decision_trace, files: walkFiles(iso.home).concat(walkFiles(iso.roomsHome), walkFiles(process.env.HOME || iso.home)).map(b => b.toString('utf8')) });
    assert.ok(!serialized.includes(marker), 'marker leaked to decision, trace, or persisted output');
    const serializedTokens = new Set(tokenize(serialized));
    const vocabTokens = new Set(tokenize(vocabText));
    assert.ok(!serializedTokens.has(marker), 'marker token leaked');
    const reasonTokens = matcher.matchJobs(row.text).reason_tokens;
    for (const token of reasonTokens) assert.ok(!Object.prototype.hasOwnProperty.call(decision, token), `reason token became decision field: ${token}`);
    assert.ok(!serialized.includes('reason_tokens'), 'reason token collection leaked');
  }
  for (const row of [...dev.match_rows, ...dev.no_match_rows]) assert.ok(matcher.matchJobs(row.text).ids.every(id => vocabulary.ids.includes(id)), 'matcher returned an id outside the closed vocabulary');
  const bad = engine.decide({}, { intentMatchIds: ['not-a-job', '../x', 'audit-room '], surface: 'cli' });
  assert.notEqual(bad.decision_trace && bad.decision_trace.selector_next_move && bad.decision_trace.selector_next_move.nest_source, 'intent_match');

  // E3 captures the existing chain recommender payload at its shipped seam.
  let captured = null;
  const chainPath = require.resolve('../lib/brain/chain-recommender.cjs');
  const originalChain = require.cache[chainPath];
  const chainModule = originalChain || { id: chainPath, filename: chainPath, loaded: true, exports: {} };
  const chainExports = chainModule.exports;
  const oldOffer = chainExports.chainOfferForReach;
  chainExports.chainOfferForReach = async (...args) => { captured = args; return null; };
  require.cache[chainPath] = chainModule;
  delete require.cache[require.resolve('../lib/mcp/tools/sensors.cjs')];
  const sensors = require('../lib/mcp/tools/sensors.cjs');
  let suggest;
  sensors.register({ registerTool(name, _schema, handler) { if (name === 'suggest_next') suggest = handler; } }, {});
  assert.equal(typeof suggest, 'function');
  const originalFetch = global.fetch;
  let suggestOff = 0, suggestOn = 0, decideOff = 0, decideOn = 0;
  const countFetch = async (...args) => { countFetch.count++; return { ok: false, status: 503, json: async () => ({}) }; };
  countFetch.count = 0; global.fetch = countFetch;
  delete process.env.MINDRIAN_INTENT_MATCH;
  await suggest({ user_text: marker }, {}); suggestOff = countFetch.count;
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  await suggest({ user_text: marker }, {}); suggestOn = countFetch.count - suggestOff;
  countFetch.count = 0;
  delete process.env.MINDRIAN_INTENT_MATCH;
  // The beta.112 ledger can have a strong language match and an empty
  // candidate pool. Exercise both states without changing either threshold.
  const NM = require('../lib/core/feyminto/next-move.cjs');
  const matched = dev.match_rows.map(row=>matcher.matchJobs(row.text, {env:{MINDRIAN_INTENT_MATCH:'on'}}).ids).filter(ids=>ids.length);
  const e4Ids = matched.find(ids=>NM.buildIntentLedgerPool(ids,null)?.[0]?.items?.length);
  assert.ok(e4Ids, 'E4 needs an above-floor message with an eligible command');
  const e4Ctx = () => ({ surface: 'cli', brainAvailable: false, intentMatchIds: e4Ids.slice(), intentRoomBound: false });
  engine.decide({}, e4Ctx()); decideOff = countFetch.count;
  countFetch.count = 0;
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  const e4On = e4Ctx(); engine.decide({}, e4On); decideOn = countFetch.count;
  assert.equal(e4On.tierCandidatesSource, 'intent_match', 'E4 on-arm must take the matched pool path');
  const empty = matched.find(ids=>!NM.buildIntentLedgerPool(ids,null)?.[0]?.items?.length);
  assert.ok(empty, 'E4 needs a match without a runnable command');
  const noCommand = {...e4Ctx(),intentMatchIds:empty};
  engine.decide({},noCommand);
  assert.equal(noCommand.intentMatchReason,'matched_no_runnable');
  assert.notEqual(noCommand.tierCandidatesSource,'intent_match');
  assert.equal(countFetch.count,decideOn,'an empty pool never calls the Brain');
  global.fetch = originalFetch;
  assert.equal(suggestOn, suggestOff, 'switch changed suggest_next Brain call count');
  assert.equal(decideOn, decideOff, 'switch changed decide Brain call count');
  console.log(`E4 brain calls: suggest_next off=${suggestOff} on=${suggestOn}; decide off=${decideOff} on=${decideOn}`);
  assert.ok(!JSON.stringify(captured || []).includes(marker), 'marker leaked to chainOfferForReach args');
  const allReasons = rows.flatMap(r => matcher.matchJobs(r.text).reason_tokens);
  // Entry 45 (counsel-approved with conditions, activation pending): the only thing the matcher may hand a Theo route
  // is the closed payload of lib/core/intent/job-key-payload.cjs. Check that payload for every row, then check that the
  // chain offer args hold no reason word. A plain substring test cannot tell a reason word from a field name
  // ("evidence") or a short word inside another word ("for"), so the offer is read as data: a closed set of keys and
  // whole words in string values.
  const jobKey = require('../lib/core/intent/job-key-payload.cjs');
  const matchOn = { env: { MINDRIAN_INTENT_MATCH: 'on' } };
  for (const row of rows) {
    const match = matcher.matchJobs(row.text, matchOn);
    const payload = jobKey.jobKeyFromMatch(match, {});
    if (!payload) continue;
    for (const key of Object.keys(payload)) assert.ok(jobKey.PAYLOAD_KEYS.includes(key), `job key payload carries a key outside the closed set: ${key}`);
    assert.ok(jobKey.JOB_IDS.includes(payload.job_id), `job key payload carries a job id outside the closed list: ${payload.job_id}`);
    assert.ok(!JSON.stringify(payload).includes('reason'), 'job key payload carries a reason field');
  }
  const OFFER_KEYS = ['companions', 'dispatch', 'evidence', 'posture', 'reach_id', 'signal'];
  const valueWords = [];
  const walkValues = (v) => { if (typeof v === 'string') valueWords.push(...v.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)); else if (Array.isArray(v)) v.forEach(walkValues); else if (v && typeof v === 'object') Object.values(v).forEach(walkValues); };
  walkValues(captured || []);
  for (const offer of (captured || [])) for (const key of Object.keys(offer || {})) assert.ok(OFFER_KEYS.includes(key), `chain payload carries a key outside the closed set: ${key}`);
  for (const token of allReasons) assert.ok(!valueWords.includes(String(token).toLowerCase()), `reason token in chain payload: ${token}`);
  const bornHook = require('./helpers/isolated-home-36925.cjs').birthFixtureRoom({ iso, slug: 'hook-room', vname: 'Test Venture', ventureText: 'Test venture onboarding platform' });
  assert.ok(bornHook && bornHook.ok === true, 'E2 fixture birth failed');
  const hookRoom = fs.realpathSync(bornHook.roomDir);
  // QA-02 Q-20: the birth session owns the active room, so an unbound session no longer inherits it. Bind the hook session.
  const hookBind = require('../lib/core/session-binding.cjs').writeSessionBinding('egress-hook-session',
    { bound: ['hook-room'], primary: 'hook-room', sticky: false }, { home: iso.roomsHome });
  assert.ok(hookBind && hookBind.ok === true, 'E2 session binding failed: ' + JSON.stringify(hookBind));
  const hookEnv = Object.assign({}, iso.env, {
    HOME: iso.home,
    MINDRIAN_HOME: path.join(iso.home, 'mindrian'),
    MINDRIAN_ROOMS_HOME: iso.roomsHome,
    MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9',
    MINDRIAN_INTENT_MATCH: 'on',
    MINDRIAN_ROOM_DIR: hookRoom,
    MINDRIAN_ROOMS_ROOT: iso.roomsHome,
    MINDRIAN_COPILOT_INJECT_FINDINGS: '0',
    MINDRIAN_VOICE_REMINDER: '0',
    MINDRIAN_NAV_NO_SUPPRESS: '1',
    MOS_NAV_TEST_DISABLE_DRAIN: '1',
  });
  const hookRun = spawnSync(process.execPath, [path.join(root, 'scripts/intent-classifier.cjs')], {
    input: JSON.stringify({ user_message: `check my room for gaps, drift and weak evidence ${marker}`, session_id: 'egress-hook-session' }),
    env: hookEnv, cwd: hookRoom, encoding: 'utf8', timeout: 20000,
  });
  assert.notEqual(hookRun.error && hookRun.error.code, 'EACCES', 'hook child could not run in sandbox');
  assert.equal(hookRun.status, 0, `hook child did not complete: status=${hookRun.status} error=${hookRun.error && hookRun.error.message}`);
  const hookBytes = walkFiles(iso.home).concat(walkFiles(iso.roomsHome));
  assert.ok(!hookBytes.some(b => b.includes(Buffer.from(marker))), 'marker leaked to a hook file');
  assert.ok(!(hookRun.stdout || '').includes(marker), 'marker leaked to hook stdout block');
  assert.ok((hookRun.stdout || '').indexOf('NAVIGATION DECISION (engine v1)') !== -1, 'E2 hook must print the decision block (engine ran)');
  const sensorsPath = require.resolve('../lib/mcp/tools/sensors.cjs');
  const Module = require('node:module');
  const sensorProbe = new Module(sensorsPath, module);
  sensorProbe.filename = sensorsPath;
  sensorProbe.paths = Module._nodeModulePaths(path.dirname(sensorsPath));
  sensorProbe._compile(fs.readFileSync(sensorsPath, 'utf8') + '\nmodule.exports._testResolveNextMove = resolveNextMove;\n', sensorsPath);
  const defaultCall = sensorProbe.exports._testResolveNextMove('e6-session', hookRoom, 'problem-definition');
  const explicitEmpty = sensorProbe.exports._testResolveNextMove('e6-session', hookRoom, 'problem-definition', { jobIds: [] });
  assert.deepEqual(defaultCall, explicitEmpty, 'three-argument caller differs from explicit empty jobIds');
  if (oldOffer === undefined) delete chainExports.chainOfferForReach; else chainExports.chainOfferForReach = oldOffer;
  if (originalChain) require.cache[chainPath] = originalChain; else delete require.cache[chainPath];
  if (prior === undefined) delete process.env.MINDRIAN_INTENT_MATCH; else process.env.MINDRIAN_INTENT_MATCH = prior;
  console.log('ok egress: decision, selector ids, and suggest_next payload');
}
function runDevpath() {
  const H = require('./helpers/isolated-home-36925.cjs');
  const iso = H.mkIsolatedHome('406-intent-devpath');
  const roomDir = path.join(iso.roomsHome, 'intent-devpath');
  fs.cpSync(path.join(root, 'tests/fixtures/272/room'), roomDir, { recursive: true });
  const matcher = require('../lib/core/intent/job-match.cjs');
  const engine = require('../lib/core/navigation-engine.cjs');
  process.env.MINDRIAN_INTENT_MATCH = 'on';
  for (const arm of ['bound', 'unbound']) {
    const rows = [...dev.match_rows, ...dev.no_match_rows].filter((row) => (row.room === 'bound') === (arm === 'bound'));
    let matched = 0; let pooled = 0; let noRunnable = 0;
    for (const row of rows) {
      const ids = matcher.matchJobs(row.text).ids;
      if (ids.length) matched++;
      const ctx = { intentMatchIds: ids, intentRoomBound: arm === 'bound', surface: 'cli', problemType: null };
      if (arm === 'bound') ctx.roomDir = roomDir;
      engine.decide({}, ctx);
      if (Array.isArray(ctx.tierCandidates) && ctx.tierCandidates.length && ctx.tierCandidates[0].items && ctx.tierCandidates[0].items.length) pooled++;
      if (ctx.intentMatchReason === 'matched_no_runnable') noRunnable++;
    }
    const rate = matched ? noRunnable / matched : 0;
    console.log(`devpath ${arm}: rows=${rows.length} matched_above_floor=${matched} non_empty_pool=${pooled} matched_no_runnable=${noRunnable} rate=${rate.toFixed(4)}`);
  }
}
if (part === 'matcher' || part === 'all') { try { runMatcher(); } catch(e) { console.error(`FAIL matcher: ${e.message}`); process.exitCode=1; } }
if (part === 'readers' || part === 'all') { try { runReaders(); } catch(e) { console.error(`FAIL readers: ${e.message}`); process.exitCode=1; } }
if (part === 'egress' || part === 'all') runEgress().then(() => { if (!process.exitCode) console.log('ALL PASS'); }).catch(e => { console.error(`FAIL egress: ${e.stack || e.message}`); process.exitCode=1; });
if (part === 'devpath') { try { runDevpath(); } catch(e) { console.error(`FAIL devpath: ${e.stack || e.message}`); process.exitCode=1; } }
function runHeldout() {
  const heldout = require('./fixtures/406/intent-match/held-out.json');
  const matcher = require('../lib/core/intent/job-match.cjs');
  const matches = heldout.match_rows;
  const noMatches = heldout.no_match_rows;
  const onEnv = { MINDRIAN_INTENT_MATCH: 'on' };
  const scored = matches.map(row => ({ row, ids: matcher.matchJobs(row.text, { env: onEnv }).ids }));
  function summary(rows) {
    const top3 = rows.filter(x => x.ids.length && x.ids.includes(x.row.expected_job)).length;
    const top1 = rows.filter(x => x.ids[0] === x.row.expected_job).length;
    return { n: rows.length, top3, top1, lower: lowerBound(top3, rows.length) };
  }
  const blindRows = scored.filter(x => x.row.origin === 'real' || x.row.origin === 'blind');
  const offeredNoMatch = noMatches.filter(row => matcher.matchJobs(row.text, { env: onEnv }).ids.length > 0).length;
  const jobs = {};
  for (const x of scored) {
    const item = jobs[x.row.expected_job] || (jobs[x.row.expected_job] = { n: 0, top3: 0 });
    item.n++;
    if (x.ids.length && x.ids.includes(x.row.expected_job)) item.top3++;
  }
  const prior = process.env.MINDRIAN_INTENT_MATCH;
  let matchedNoRunnable = 0, matchedCount = 0;
  try {
    process.env.MINDRIAN_INTENT_MATCH = 'on';
    const engine = require('../lib/core/navigation-engine.cjs');
    for (const x of scored) {
      if (!x.ids.length) continue;
      matchedCount++;
      const ctx = { surface: 'cli', brainAvailable: false, intentMatchIds: x.ids, intentRoomBound: false };
      engine.decide({}, ctx);
      if (ctx.intentMatchReason === 'matched_no_runnable') matchedNoRunnable++;
    }
  } finally {
    if (prior === undefined) delete process.env.MINDRIAN_INTENT_MATCH;
    else process.env.MINDRIAN_INTENT_MATCH = prior;
  }
  const all = summary(scored);
  const realBlind = summary(blindRows);
  const falseOffers = { count: offeredNoMatch, rate: noMatches.length ? offeredNoMatch / noMatches.length : 0 };
  const result = {
    all, real_blind: realBlind, false_offers: falseOffers, per_job: jobs,
    confusion: scored.filter(x => !x.ids.length || !x.ids.includes(x.row.expected_job)).map(x => ({ id: x.row.id, expected_job: x.row.expected_job, got: x.ids })),
    matched_no_runnable: { count: matchedNoRunnable, rate: matchedCount ? matchedNoRunnable / matchedCount : 0 },
  };
  result.pass = all.lower >= 0.80 && realBlind.lower >= 0.80 && falseOffers.rate <= 0.10;
  console.log(`HELDOUT ${JSON.stringify(result)}`);
  console.log(`HELDOUT_GATE ${result.pass ? 'PASS' : 'FAIL'}`);
}
if (part === 'heldout') { try { runHeldout(); } catch (e) { console.error(`FAIL heldout: ${e.stack || e.message}`); process.exitCode = 1; } }
if (part !== 'egress' && part !== 'all' && part !== 'heldout' && !process.exitCode) console.log('ALL PASS');
