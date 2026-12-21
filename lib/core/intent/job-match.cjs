'use strict';

const path = require('node:path');
const { tokenize } = require('./stop-words.cjs');

// Development set 2026-11-28: 60 match rows, 36 no-match rows, 3 false offers at floor 4.725, top-3 accuracy 54/60.
const INTENT_MATCH_FLOOR = 4.725;
let index;

function loadIndex() {
  if (index) return index;
  const vocabulary = require(path.resolve(__dirname, '../../../data/job-vocabulary.json'));
  const docs = vocabulary.ids.map(id => {
    const job = vocabulary.jobs[id];
    const text = [job.sentence, job.slots.when, job.slots.want, job.slots.so, job.summary].join(' ');
    const tokens = tokenize(text);
    const tf = new Map();
    for (const token of tokens) tf.set(token, (tf.get(token) || 0) + 1);
    return { id, tokens, tf, length: tokens.length };
  });
  const df = new Map();
  for (const doc of docs) for (const term of doc.tf.keys()) df.set(term, (df.get(term) || 0) + 1);
  index = { ids: vocabulary.ids, docs, df, avgLength: docs.reduce((n,d)=>n+d.length,0) / docs.length };
  return index;
}

function matchEnabled(env) { return (env || process.env).MINDRIAN_INTENT_MATCH === 'on'; }

function scoreJobs(message) {
  if (typeof message !== 'string' || !message) return [];
  const data = loadIndex();
  const terms = [...new Set(tokenize(message))];
  if (!terms.length) return [];
  const N = data.docs.length, k1 = 1.2, b = 0.75;
  return data.docs.map((doc, order) => {
    let score = 0;
    for (const term of terms) {
      const tf = doc.tf.get(term) || 0;
      if (!tf) continue;
      const df = data.df.get(term) || 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      score += idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * doc.length / data.avgLength));
    }
    const shared_tokens = terms.filter(term => doc.tf.has(term));
    return { id: doc.id, score, shared_tokens, order };
  }).filter(row=>row.score>0).sort((a,b)=>b.score-a.score || a.order-b.order);
}

function matchJobs(message, opts = {}) {
  if (!matchEnabled(opts.env) || typeof message !== 'string' || !message) return { ids: [], reason_tokens: [] };
  const deadlineMs = opts.deadlineMs === undefined ? 50 : opts.deadlineMs;
  const start = process.hrtime.bigint();
  const data = loadIndex();
  const terms = [...new Set(tokenize(message))];
  if (!terms.length) return { ids: [], reason_tokens: [] };
  const N = data.docs.length, k1 = 1.2, b = 0.75;
  const ranked = [];
  for (let i=0;i<data.docs.length;i++) {
    const doc=data.docs[i]; let score=0;
    for (const term of terms) {
      const tf=doc.tf.get(term)||0; if(!tf) continue;
      const df=data.df.get(term)||0, idf=Math.log(1+(N-df+0.5)/(df+0.5));
      score += idf*(tf*(k1+1))/(tf+k1*(1-b+b*doc.length/data.avgLength));
    }
    ranked.push({id:doc.id,score,order:i,shared_tokens:terms.filter(term=>doc.tf.has(term))});
    if (Number(process.hrtime.bigint()-start)/1e6 > deadlineMs) return {ids:[],reason_tokens:[]};
  }
  ranked.sort((a,b)=>b.score-a.score||a.order-b.order);
  if (!ranked[0] || ranked[0].score < INTENT_MATCH_FLOOR) return {ids:[],reason_tokens:[]};
  const matches = ranked.filter(row => row.score > 0 && data.ids.includes(row.id)).slice(0, 3);
  const ids = matches.map(row => row.id);
  const reason_tokens=ranked[0].shared_tokens.slice().sort().slice(0,5);
  // suggest_next scopes Theo only to strong matches. Keep the full local ranking from the same scoring pass.
  if (opts.requireFloorForEach) {
    return { ids: matches.filter(row => row.score >= INTENT_MATCH_FLOOR).map(row => row.id), moveJobIds: ids, reason_tokens };
  }
  return {ids,reason_tokens};
}

module.exports = { matchJobs, matchEnabled, scoreJobs, INTENT_MATCH_FLOOR };
