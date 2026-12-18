const {test}=require('node:test');
const assert=require('node:assert/strict');
const {scoreOutcome}=require('../lib/core/odi-opportunity.cjs');
const s={basis:'illustration',outcome:'Reduce time to trace an excluded run',segment:'lab',period:'pilot',source:'synthetic',respondents:100,important:80,satisfied:30};
test('separate opportunity from gap and fit',()=>{
  const r=scoreOutcome(s);
  assert.equal(r.score,13);
  assert.equal(r.methodFit,false);
  assert.equal(r.state,'illustration');
  assert.equal(scoreOutcome({...s,basis:'survey'}).state,'reported_sample');
  for (const [important,satisfied,expected] of [[100,0,20],[0,0,0],[50,50,5],[40,90,4]])
    assert.equal(scoreOutcome({...s,important,satisfied}).score,expected);
});
test('missing evidence never becomes zero',()=>{
  for (const patch of [{important:-1},{satisfied:101},{important:0.1},{respondents:0},{source:''},{period:null},{satisfied:null},{basis:'guess'}])
    assert.equal(scoreOutcome({...s,...patch}).score,null);
  assert.equal(scoreOutcome().score,null);
});
