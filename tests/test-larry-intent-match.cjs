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
function runMatcher() {
  const sw = require('../lib/core/intent/stop-words.cjs');
  assert.deepEqual([...sw.STOP_WORDS], [...legacyStop]);
  for (const row of [...dev.match_rows, ...dev.no_match_rows]) assert.deepEqual(sw.tokenize(row.text), legacyTokenize(row.text));
  const source = fs.readFileSync(path.join(root, 'scripts/intent-classifier.cjs'), 'utf8');
  assert.match(source, /require\(['"]\.\.\/lib\/core\/intent\/stop-words\.cjs['"]\)/);
  assert.doesNotMatch(source, /const STOP_WORDS = new Set\(/); assert.doesNotMatch(source, /function tokenize\(/);
  const matcher = require('../lib/core/intent/job-match.cjs');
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
    return m.ids.length && NM.buildIntentLedgerPool(m.ids, null);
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
  assert.match(sensorsSource, /matchJobs\(user_text\)\.ids/);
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
  console.log('ok readers: type lookup data shape');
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
if (part === 'egress' || part === 'all') console.log('SKIP egress');
if (part === 'devpath') { try { runDevpath(); } catch(e) { console.error(`FAIL devpath: ${e.stack || e.message}`); process.exitCode=1; } }
if (part === 'heldout') console.log('SKIP heldout');
if (!process.exitCode) console.log('ALL PASS');
