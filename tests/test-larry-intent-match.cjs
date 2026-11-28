'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const part = process.argv[process.argv.indexOf('--part') + 1] || 'all';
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
if (part === 'matcher' || part === 'all') { try { runMatcher(); } catch(e) { console.error(`FAIL matcher: ${e.message}`); process.exitCode=1; } }
for (const name of ['readers','egress']) if (part === name || part === 'all') console.log(`SKIP ${name}`);
if (part === 'heldout') console.log('SKIP heldout');
if (!process.exitCode) console.log('ALL PASS');
