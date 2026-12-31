'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createMemory } = require('../memory.cjs');

async function fixture(engine) {
  let stored, tool, close, closed=false, failing=false;
  const calls=[];
  const ctx={
    effect(fn) {close=fn();}, tools:{ register(t){tool=t;} }, get(name){assert.equal(name,'sessionSearch');return engine;},
    storageDomain:{ async open(spec){assert.match(spec.name,/^[a-z][a-z0-9_]*$/);stored=spec.global.initial;return {global:{get:()=>stored,async set(v){
      if(failing){failing=false;throw Error('disk full');}
      stored=spec.global.schema.parse(v); calls.push(stored.profile.share);
    }},close:async()=>{closed=true;}};} }
  };
  const memory=await createMemory(ctx,{});
  return {memory,tool,close:()=>close(),closed:()=>closed,failWrite:()=>{failing=true;},calls};
}
function turn(id,text='Sample caption') { return {id:String(id),role:'user',text}; }
function practice(id,messages,at=24){return {id,title:'Practice: travel',at,duration:12,messages};}

test('initial state, concurrent partial patches, detached reads and cleanup',async()=>{
  const f=await fixture(),{memory:m}=f;
  const init=await m.get();assert.deepEqual(init,{profile:{level:'B1',goal:'',notes:'',share:true},words:[],sessions:[]});
  init.profile.share=false;assert.equal((await m.get()).profile.share,true);
  await Promise.all([m.update('profile',{goal:'A clear handoff'}),m.update('profile',{notes:'More pauses'})]);
  assert.deepEqual((await m.get()).profile,{level:'B1',goal:'A clear handoff',notes:'More pauses',share:true});
  f.failWrite();await assert.rejects(m.update('profile',{goal:'not published'}),/disk full/);
  assert.equal((await m.get()).profile.goal,'A clear handoff');await f.close();assert.ok(f.closed());
});

test('word lifecycle normalizes keys and preserves learner context on partial updates',async()=>{
  const {memory:m}=await fixture();
  const p={word:' Figure   Out ',meaning:'弄明白',sentence:'We will figure out the route.'};
  const one=await m.update('word',p);assert.equal(one.words.length,1);assert.equal(one.words[0].word,'figure out');assert.equal(one.words[0].lemma,'figure out');
  one.words[0].meaning='this must not mutate';assert.equal((await m.get()).words[0].meaning,'弄明白');
  const two=await m.update('word',{word:'figure out',phonetic:'/…/'});assert.equal(two.words.length,1);assert.equal(two.words[0].sentence,p.sentence);
  assert.deepEqual((await m.update('removeWord',{word:'FIGURE OUT'})).words,[]);
});

test('explicit deletes only: rolling session updates retain older and revised captions',async()=>{
  const {memory:m}=await fixture();
  await m.update('session',practice('A',[turn(1),turn(2)],1));await m.update('session',practice('B',[turn(3)],2));
  const s=await m.update('session',practice('A',[turn(2,'Final caption'),turn(4)],80));
  assert.equal(s.sessions.length,2);assert.deepEqual(s.sessions.map(v=>v.id),['B','A']);
  assert.deepEqual(s.sessions[1].messages,[turn(1),turn(2,'Final caption'),turn(4)]);
  await m.update('removeSession',{id:'A'});assert.deepEqual((await m.get()).sessions.map(v=>v.id),['B']);
});

test('native tool honors queued consent and cannot change share; updates propagate to profile/prompt',async()=>{
  const {memory:m,tool:t}=await fixture();assert.equal(t.name,'english_studio_memory');
  const execute=p=>t.execute(p,{});
  await m.update('word',{word:'address',meaning:'处理'});await m.update('session',practice('private-id',[turn(7,'Discuss private detail')]));
  const got=await execute({action:'profile',goal:'Practice meetings'});assert.match(got.text,/Practice meetings/);
  assert.match((await execute({action:'read'})).text,/address/);assert.match(await m.prompt(),/Practice meetings/);
  const race=[m.update('profile',{share:false}),execute({action:'read'}),execute({action:'profile',goal:'blocked'}),m.prompt()];
  const [off,read,write,prompt]=await Promise.allSettled(race);assert.equal(off.value.profile.share,false);
  for(const result of [read,write]){assert.equal(result.status,'rejected');assert.match(result.reason.message,/共享/);assert.doesNotMatch(result.reason.message,/private|meetings|address/i);}
  assert.equal(prompt.value,'');await assert.rejects(execute({action:'profile',share:true}),/共享/);
  assert.equal((await m.get()).profile.goal,'Practice meetings');await m.update('profile',{share:true});
  await assert.rejects(execute({action:'profile',share:false}),/不能改变共享/);
  await execute({action:'plan',goal:'Talk about buses'});assert.match(await m.prompt(),/Talk about buses/);
  assert.match((await execute({action:'history',sessionId:'private-id'})).text,/Discuss private detail/);
});

test('history search is bounded, explicit, field-filtered; not in shared tool/prompt',async()=>{
  let calls=0;
  const engine={capabilities:()=>({enabled:true,maxLimit:3,indexedFields:['title','prompt','response','thinking','tool-result']}),
    async search(q,options){calls++;assert.deepEqual(q,{query:'hat',scope:{kind:'global'},fields:['title','prompt','response'],limit:3});assert.ok(options.signal);
      return {items:[{title:'Price',match:{field:'prompt',snippet:'a unique hat'}},{title:'secret',match:{field:'thinking',snippet:'must be hidden'}}]};}};
  const {memory:m,tool:t}=await fixture(engine);await m.get();await m.prompt();await t.execute({action:'read'});assert.equal(calls,0);
  assert.deepEqual(await m.search(' hat '),[{title:'Price',snippet:'a unique hat'}]);assert.equal(calls,1);
  assert.doesNotMatch(await m.prompt(),/unique hat/);assert.doesNotMatch(JSON.stringify(await m.get()),/unique hat/);
  await assert.rejects(t.execute({action:'search',query:'hat'}));assert.equal(calls,1);
});

test('8 MiB quota rejects write without evicting history and allows deletion and new writes',async()=>{
  const {memory:m}=await fixture();const big='汉'.repeat(3900);
  const saved=practice('1',Array.from({length:340},(_,i)=>turn(i,big)));
  await m.update('session',saved);await m.update('session',{...saved,id:'2'});
  await assert.rejects(m.update('session',{...saved,id:'3'}),/空间已满/);
  assert.deepEqual((await m.get()).sessions.map(v=>v.id),['2','1']);
  await m.update('profile',{share:false});await m.update('removeSession',{id:'2'});
  assert.equal((await m.update('session',{...saved,id:'3'})).sessions.length,2);
});
