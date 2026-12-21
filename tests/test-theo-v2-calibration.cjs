'use strict';
// In-process MCP and Core fixtures. No credentials, service, or existing room.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { makeRoom, stateWith } = require('./fixtures/412/room-fixtures.cjs');
const { askTheoForNest, scopedWithFallback } = require('../lib/core/feyminto/theo-ask.cjs');
const job = 'compare-options';
const handles = { problem_type: 'IllDefined', section_kind: 'problem-definition', job_id: job, frameworks: [] };
const ask = callTool => askTheoForNest(handles, { callTool, origin: 'fixture', pin: {user_job_ids: [job]} });

test('suggest_next keeps the saved goal and chain fallback while resolving one turn job', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'v2-jobs-'));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  for (const [key,value] of Object.entries({HOME:dir, USERPROFILE:dir, MINDRIAN_ROOMS_HOME:dir, MINDRIAN_DISABLE_AUTO_REGISTER:'1'})) {
    const prev = process.env[key]; process.env[key] = value;
    t.after(() => { if (prev == null) delete process.env[key]; else process.env[key] = prev; });
  }
  const room = makeRoom(dir, {state:stateWith(['domain: unknown'])});
  fs.mkdirSync(path.join(room,'.mindrian'),{recursive:true});
  fs.writeFileSync(path.join(room,'.mindrian','auto-explore-412-sn.json'), '{"fired":true}');
  fs.mkdirSync(path.join(room,'problem-definition'), {recursive:true});
  const state = require('../lib/hmi/jtbd-state.cjs');
  assert.ok(state.setGoal(room,{jtbd:'prepare-pitch'}));
  const cr = require('../lib/brain/chain-recommender.cjs');
  const moves = require('../lib/core/feyminto/next-move.cjs');
  const seen = {};
  const chain = { grounded:true, chain:[{step:1, framework:'Assumption Challenging'}] };
  t.mock.method(cr,'chainOfferForReach',async (_reach,opts) => { seen.chain=opts.jobScope?.job_id; return chain; });
  t.mock.method(cr,'methodContextForPull',async opts => {
    seen.method=opts;
    return opts.goalJob?.id==='prepare-pitch' ? {kind:'recipe_offer',say:["Theo's pitch recipe (PwS-approved).","Step 1: Pitch."]} : null;
  });
  t.mock.method(moves,'nextMoveForSection',opts => { seen.local=opts.jobIds; return null; });
  let handler;
  require('../lib/mcp/tools/sensors.cjs').register({
    registerTool(n,_cfg,h){if(n==='suggest_next')handler=h;},tool(){},server:{getClientCapabilities(){return {};}}
  },{fallbackRoomDir:room});
  const run = async args => JSON.parse((await handler(args,{sessionId:'v2-isolated'})).content[0].text);
  const reply = await run({section:'problem-definition',job_id:job});
  assert.equal(seen.chain,job);
  assert.equal(seen.method.goalJob,null);
  assert.equal(seen.method.chainOffer,chain);
  assert.deepEqual(seen.local,[job]);
  assert.notEqual(reply.next_move_source,'theo_recipe_offer');
  assert.equal(reply.goal_job.id,'prepare-pitch');
  assert.equal(state.getGoal(room).jtbd,'prepare-pitch');
  const next = await run({});
  assert.equal(seen.method.goalJob.id,'prepare-pitch');
  assert.equal(next.next_move_source,'theo_recipe_offer');
  delete seen.method;
  const sectionOnly=await run({section:'problem-definition'});
  assert.equal(seen.chain,'find-problem');
  assert.equal(seen.method.goalJob,null);
  assert.equal(seen.method.chainOffer,chain);
  assert.equal(seen.local,undefined);
  assert.equal(sectionOnly.goal_job.id,'prepare-pitch');
  assert.notEqual(sectionOnly.next_move_source,'theo_recipe_offer');
  const matcher = require('../lib/core/intent/job-match.cjs');
  const original = matcher.matchJobs;
  const one = 'test whether people want this';
  const env = { MINDRIAN_INTENT_MATCH:'on' };
  t.mock.method(matcher,'matchJobs',(text,opts) => text===one
    ? original(text,{...opts,env})
    : {ids:['not-a-job',job,job,'prepare-pitch']});
  await run({section:'problem-definition',user_text:one});
  assert.equal(seen.chain,'validate-idea');
  assert.deepEqual(seen.local,original(one,{env}).ids);
  assert.equal(seen.method.goalJob,null);
  await run({section:'problem-definition',job_id:'validate-idea',user_text:'Two simultaneous goals'});
  assert.equal(seen.chain,'validate-idea');
  assert.deepEqual(seen.local,['validate-idea',job,'prepare-pitch']);
  delete seen.chain; delete seen.method; delete seen.local;
  const ambiguous=await run({section:'problem-definition',user_text:'Two simultaneous goals'});
  assert.deepEqual(seen,{});
  assert.equal(seen.method,undefined);
  assert.equal(ambiguous.chain_offer,undefined);
  assert.equal(ambiguous.method_context,undefined);
  assert.equal(ambiguous.nest_provenance,undefined);
  assert.match(ambiguous.reason_detail,/Ask which/);
  assert.equal(ambiguous.next_move.primary,null);
  assert.equal(ambiguous.next_move_reason,'ambiguous_job');
  assert.deepEqual(ambiguous.next_move.candidate_jobs,[job,'prepare-pitch']);
  assert.notEqual(ambiguous.next_move_source,'theo_recipe_offer');
  assert.equal(state.getGoal(room).jtbd,'prepare-pitch');
});

const statement = {status:'ruled', via:'alias_twin', twin:'Other name', pws_jtbd:'Compare two routes',
  pws_jtbd_pws_backed:false, pws_jtbd_basis:'model-drafted', unexpected:'discard-me'};
const contract = require('../lib/core/theo-method-context.cjs').loadPin().nest_contract;
const send = (match, id=job) => ({status:'scoped', job_id:id, job_match:match, request_id:'discard-me',
  section_kind:'strategy',nest_contract:contract.version,canon:{sha256:contract.section_job_canon.sha256}});
function fixture(tool,_args,opts) {
  if (!opts) return {rows:[]};
  opts.onScope({...opts.jobScope, section_kind:'strategy', scoped_any_attempt:true, scoped_final:true, reason:null});
  if (tool==='recommend_chain') return {
    chain:[{step:1,framework:'First',provenance_tier:'general'},{step:2,framework:'Second',provenance_tier:'owner'}],
    nest:send({basis:'all_jobs',by_step:[
      {step:2,job_fit:'serves_job',fit_source:'statement',statement_fit:'strong',statement,unexpected:'discard-me'},
      {step:1,job_fit:'none',fit_source:'none',statement_fit:null,statement:{status:'none'}}
    ]})
  };
  return {rows:[{command:'help'},{command:'analyze-needs',framework:'First'}],nest:send({
    basis:'first_job_only',false_means:'not_first_job_or_unknown',serves_job_by_row:[true,false],
    fit_source_by_row:['command','statement'],statement_fit_by_row:[null,'partial'],
    statement_by_row:[{status:'none'},statement], job_position_by_row:[0,null]
  })};
}
test('FeyMinto keeps fit evidence by original step and command index through filtering', async () => {
  const r=await ask(fixture);
  assert.deepEqual(r.results.commands.map(c=>c.command),['analyze-needs']);
  assert.equal(r.results.route_chain.nest.job_match.basis,'all_jobs');
  assert.deepEqual(r.results.route_chain.nest.job_match.by_step.map(x=>x.step),[1,2]);
  assert.equal(r.results.route_chain.nest.job_match.by_step[1].statement.twin,'Other name');
  assert.equal(r.results.route[1].provenance_tier,'owner');
  const m=r.results.commands_nest.job_match;
  assert.deepEqual(m.fit_source_by_row,['statement']);
  assert.deepEqual(m.serves_job_by_row,[false]);
  assert.equal(m.false_means,'not_first_job_or_unknown');
  assert.equal(m.statement_by_row[0].via,'alias_twin');
  assert.doesNotMatch(JSON.stringify(r),/discard-me|request_id/);
});
test('no answer preserves both ranked dispatch records and never reports a successful read',async()=>{
  const r=await ask((tool,args,opts)=>{opts?.onScope({...opts.jobScope,scoped_any_attempt:true,scoped_final:false,reason:'channel_off'}); throw Error('discard-me');});
  assert.equal(r.asked,false);
  assert.equal(r.queries_sent,3);
  assert.deepEqual(r.nest_provenance.map(p=>p.tool),['commands_for_problem_type','recommend_chain']);
  assert.doesNotMatch(JSON.stringify(r),/discard-me/);
  assert.equal((await askTheoForNest(handles,{offline:true})).queries_sent,0);
});
test('the Core build_unattested reason and its legacy spelling stay distinct with exactly one fallback',async()=>{
  for (const reason of ['build_unattested','build_not_attested','discard-me']){
    let calls=0;
    const r=await scopedWithFallback(()=>({nest:{status:'mismatch',reason}}),()=>{calls++;return {chain:[]};});
    assert.equal(r.fallback,'canon_mismatch:'+(reason==='discard-me'?'other':reason));
    assert.equal(calls,1);
  }
});

test('a stale job, duplicate step, or shifted column contributes no fit evidence',async()=>{
  for (const fault of ['job','step','column','fallback','version','section','canon','evidence']) {
    const r=await ask((tool,args,opts)=>{
      const result=fixture(tool,args,opts);
      if (!opts) return result;
      if(fault==='job') result.nest.job_id='prepare-pitch';
      if(fault==='section') result.nest.section_kind='problem-definition';
      if(fault==='canon') result.nest.canon.sha256='0'.repeat(64);
      if(fault==='version') result.nest.nest_contract=2;
      if(fault==='evidence' && result.chain) result.nest.job_match.by_step[0].fit_source='none';
      if(fault==='step' && result.chain) result.nest.job_match.by_step[0].step=1;
      if(fault==='column' && result.rows) result.nest.job_match.statement_by_row.pop();
      if(fault==='fallback') opts.onScope({...opts.jobScope,scoped_final:false,reason:'channel_off'});
      return result;
    });
    if (fault!=='column') {
      assert.equal(r.results.route_chain?.nest,undefined);
      const face = require('../lib/core/feyminto/theo-face.cjs').renderTheoFace({
        identity:{ok:true,room_id:'fixture',repaired:false}, section:'problem-definition', ask:r,
      });
      assert.doesNotMatch(face.body, /put the methods that serve it first|Theo puts Second/);
    }
    if (fault!=='step' && fault!=='evidence') assert.equal(r.results.commands_nest,undefined);
  }
});

test('a column mismatch before filtering or conflicting fit sources cannot supply evidence',async()=>{
  const r=await ask((tool,args,opts)=>{
    const result=fixture(tool,args,opts);
    if (result.chain) result.nest.job_match.by_step[0].statement_fit=null;
    if (opts && result.rows) result.nest.job_match.serves_job_by_row[0]=false;
    return result;
  });
  assert.equal(r.results.route_chain?.nest,undefined);
  assert.equal(r.results.commands_nest,undefined);
  assert.equal(r.results.route.length,2);
  assert.equal(r.results.commands.length,1);
});

test('a job link can stand alone, but empty ruled text is not a statement', async () => {
  for (const shown of [{ status: 'none' }, { ...statement, pws_jtbd: '' }]) {
    const r = await ask((tool, args, opts) => {
      const result = fixture(tool, args, opts);
      if (result.chain) result.nest.job_match.by_step[0].statement = shown;
      if (opts && result.rows) result.nest.job_match.statement_by_row[1] = shown;
      return result;
    });
    assert.equal(!!r.results.route_chain?.nest, shown.status === 'none');
    assert.equal(!!r.results.commands_nest, shown.status === 'none');
  }
});

test('the generated Theo face explains the serving step and preserves its source and the other option',async()=>{
  const result=await ask(fixture);
  const face=require('../lib/core/feyminto/theo-face.cjs').renderTheoFace({
    identity:{ok:true,room_id:'fixture',repaired:false}, section:'problem-definition', ask:result,
  });
  assert.match(face.body,/Theo puts Second here because it serves your job/);
  assert.doesNotMatch(face.body,/Theo puts First|discard-me/);
  assert.match(face.body,/First/);
});

test('an existing hand guide survives Phase 415 and a second session sees the current question',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'v2-guide-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for(const [key,value] of Object.entries({HOME:dir, USERPROFILE:dir, MINDRIAN_ROOMS_HOME:dir, MINDRIAN_DISABLE_AUTO_REGISTER:'1'})){
    const prev=process.env[key]; process.env[key]=value;
    t.after(()=>{if(prev==null)delete process.env[key];else process.env[key]=prev;});
  }
  const f=require('./fixtures/415/hub-fixtures.cjs');
  const {ensureRoomHub}=require('../lib/core/room-hub.cjs');
  const room=makeRoom(dir,{name:'tto-room',state:stateWith(['domain: unknown'])});
  const fixtureDb=require('../lib/core/room-db.cjs');
  fixtureDb.closeRoomDb(fixtureDb.openRoomDb(room));
  const guide=path.join(room,'AGENTS.md');
  const hand='---\ntype: guide\n---\n# Operator notes\nPreserve this hand note.\n';
  fs.writeFileSync(guide,hand);
  f.setQuestion(room,'Which route should we test first?');
  const ensure=()=>ensureRoomHub(room,{trigger:'open_room'});
  assert.equal(ensure().status,'written');
  assert.equal(ensure().status,'unchanged');
  assert.ok(fs.readFileSync(guide,'utf8').includes(hand));
  assert.match(fs.readFileSync(path.join(room,'CLAUDE.md'),'utf8'),/@AGENTS\.md/);
  let handler;
  require('../lib/mcp/tools/context.cjs').register({
    registerTool(name,_config,h){if(name==='context_assemble')handler=h;},
    tool(name,_desc,_shape,h){if(name==='context_assemble')handler=h;},server:{getClientCapabilities(){return {};}}
  },{fallbackRoomDir:room,surface:'cli'});
  const read=async (sessionId,params={})=>JSON.parse((await handler(params,{sessionId})).content[0].text.split('\n\n## Suggested Next')[0]).hub;
  const first=await read('tto-first');
  assert.match(first.agents,/Which route/);
  assert.doesNotMatch(first.agents,/Preserve this hand note/);
  assert.equal((await read('tto-first')).unchanged,true);
  const frames=require('../lib/core/frame-provenance.cjs');
  const text='Can the partner name a tester and a date?';
  const account='Deck slide 4 assumes a pilot. Call line 7 confirms only a conversation. Keep the spin-out open.';
  const change=payload=>f.withDb(room,db=>frames.setGoverningQuestion(db,room,{text,origin:'chosen',...payload}));
  assert.equal(change({}).reason,'change_needs_account');
  assert.equal(ensure().status,'unchanged');
  const oldGuide=fs.readFileSync(guide,'utf8');
  assert.equal(change({account}).ok,true);
  assert.match(fs.readFileSync(guide,'utf8'),/name a tester/);
  assert.equal(ensure().status,'unchanged');
  // Simulate a stale guide from a prior build. Full and auto reads must stay read-only.
  fs.writeFileSync(guide,oldGuide);
  const again=await read('tto-first',{hub:'full'});
  assert.doesNotMatch(again.agents,/Which route/);
  assert.notEqual(first.fingerprint,again.fingerprint);
  assert.match(again.agents,/name a tester/);
  assert.deepEqual(await read('tto-second'),again);
  assert.equal(fs.readFileSync(guide,'utf8'),oldGuide);
  assert.equal(ensure().status,'written');
  const history=f.withDb(room,db=>frames.readQuestionHistory(db,room));
  assert.equal(history.versions.length,2);
  assert.equal(history.versions[0].text,'Which route should we test first?');
  assert.equal(history.versions[1].account_text,account);
  assert.equal(history.versions[1].text,text);
  assert.equal(fs.readFileSync(guide,'utf8').split(hand).length,2);
  const failed=t.mock.method(require('../lib/core/room-hub.cjs'),'writeHubFiles',()=>{throw Error('synthetic');});
  const updated=change({text:'Who can confirm the test date?',account:'The partner named a tester. The date is still missing.'});
  assert.equal(updated.ok,true);
  assert.equal(failed.mock.callCount(),1);
  assert.equal(f.withDb(room,db=>frames.readQuestionHistory(db,room)).versions.length,3);
  assert.match((await read('tto-first')).agents,/confirm the test date/);
  assert.match((await read('tto-third',{hub:'full'})).agents,/confirm the test date/);
  failed.mock.restore();
  const sealed=makeRoom(dir,{name:'sealed-tto'});
  fs.writeFileSync(path.join(sealed,'GUARDRAIL.md'),'sealed');
  assert.equal(ensureRoomHub(sealed,{trigger:'open_room'}).status,'sealed');
  assert.equal(fs.existsSync(path.join(sealed,'AGENTS.md')),false);
});
