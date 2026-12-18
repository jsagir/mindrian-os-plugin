'use strict';
// Strategyn Opportunity Algorithm. Aggregate counts for the same respondents.
// Never infer a denominator or treat an individual rating as survey evidence.
function scoreOutcome(sample) {
  const {outcome, segment, source, period, respondents:n, important:i, satisfied:s, basis} = sample ?? {};
  if (![outcome,segment,source,period].every(v=>typeof v==='string' && v.trim()) ||
      !['survey','illustration'].includes(basis) ||
      ![n,i,s].every(Number.isSafeInteger) || n<1 || i<0 || i>n || s<0 || s>n)
    return {state:'insufficient_evidence',score:null};
  return {
    state:basis==='survey'?'reported_sample':'illustration',
    outcome,segment,source,period,respondents:n,important:i,satisfied:s,
    importance:10*(i/n),satisfaction:10*(s/n),
    score:10*((i+Math.max(i-s,0))/n),
    formula:'I + max(I - S, 0)',scale:[0,20],
    representativenessVerified:false,methodFit:false
  };
}
module.exports={scoreOutcome};
if (require.main===module) {
  const sample=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
  console.log(JSON.stringify(scoreOutcome(sample)));
}
