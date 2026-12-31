const test=require('node:test');const assert=require('node:assert/strict');
const {makeSettings,makeStudioController,validateSettings,DEFAULTS}=require('../studio.cjs');
function fixture(initial=DEFAULTS,extra={}){
  let stored=null, pref={...initial};
  const creds={readRecord:async()=>stored,describeRecord:async()=>({configured:!!stored}),describe:async()=>({configured:false}),resolve:async()=>undefined,modifyRecord:async(_,f)=>{stored=await f(stored)},deleteRecord:async()=>{stored=null}};
  const settings=makeSettings(creds,{get:()=>pref,set:async x=>{pref=x}});
  const turns=[],sent=[],events=[];let closeHook,remote;
  const memory={get:async()=>({profile:{level:'B1',goal:'',share:true},words:[],sessions:turns}),update:async(op,p)=>{assert.equal(op,'session');turns.push(p)},prompt:async()=>'Practice dates',search:async()=>[{snippet:'unselected history'}]};
  const c=makeStudioController({ctx:extra.ctx||{},memory,settings,dictionary:extra.dictionary||{},createLive(options){remote=options;return{close(){sent.push('close')},audio(x){sent.push(x)},interrupt(){sent.push('interrupt')},text(x){sent.push(x)}}}})({emit:e=>events.push(e),onClose:f=>{closeHook=f}});
  return {settings,c,turns,sent,events,remote:()=>remote,close:()=>closeHook()};
}
test('settings never return a secret, retention and deletion explicit',async()=>{
  const {settings,c}=fixture();assert.equal((await c('init')).settings.hasKey,false);
  const model='qwen3.5-omni-plus-realtime';await settings.set({key:'private-test',model});await settings.set({voice:'Tina'});
  assert.equal(await settings.secret(),'private-test');const pub=await c('init');assert.equal(pub.settings.model,model);assert.equal(pub.settings.hasKey,true);assert.ok(!JSON.stringify(pub).includes('private-test'));await settings.set({clearKey:true});assert.equal(await settings.secret(),'');
});
test('reject non-provider model and endpoint-shaped workspace',async()=>{
  assert.throws(()=>validateSettings({model:'text-chat'}));assert.throws(()=>validateSettings({workspace:'https://invalid.example'}));assert.throws(()=>validateSettings({model:'qwen3.8-omni-flash-realtime'}));
});
test('no credential no recording or live request',async()=>{
  const f=fixture();await assert.rejects(f.c('start'),/API Key/);assert.equal(f.remote(),undefined);
});
test('one provider connection, bidirectional messages, user-selected context only, local text checkpoint on close',async()=>{
  const f=fixture();await f.settings.set({key:'dummy'});await f.c('search',{query:'demo'});await f.c('start',{topic:'Travel',context:'Selected sentence'});assert.match(f.remote().instructions,/Selected sentence/);assert.doesNotMatch(f.remote().instructions,/unselected history/);
  await assert.rejects(f.c('start'),/已经/);f.remote().emit({type:'message',id:'1',role:'user',text:'I wo'});f.remote().emit({type:'message',id:'1',role:'user',text:'I work here.',final:true});f.remote().emit({type:'message',id:'2',role:'assistant',text:'Tell me more.',final:true});
  await f.c('audio',{data:'AQI='});await f.c('text',{text:'okay'});await f.c('interrupt');await f.close();assert.deepEqual(f.sent,['AQI=','okay','interrupt','close']);assert.equal(f.turns.length,1);assert.deepEqual(f.turns[0].messages.map(e=>e.text),['I work here.','Tell me more.']);await assert.rejects(f.c('audio'),/关闭/);
});
test('rapid start then stop cancels pending launch',async()=>{
  const f=fixture();await f.settings.set({key:'dummy'});const start=f.c('start',{});await f.c('stop');await assert.rejects(start,/取消/);assert.equal(f.remote(),undefined);
});
test('provider disconnect preserves the visible transcript exactly once; late events do not leak into a new call',async()=>{
  const f=fixture();await f.settings.set({key:'dummy'});await f.c('start');const first=f.remote();
  first.emit({type:'message',id:'u',role:'user',text:'Good morning',final:true});first.emit({type:'closed'});
  await f.c('stop');await f.c('start');first.emit({type:'message',id:'a',role:'assistant',text:'stale'});await f.c('stop');
  assert.equal(f.turns.length,1);assert.equal(f.turns[0].messages[0].text,'Good morning');assert.equal(f.events.some(e=>e.text==='stale'),false);
});
test('DSH environment reference supplies a fallback key without leaking it to settings',async()=>{
  const creds={describeRecord:async()=>({configured:false}),describe:async()=>({configured:true}),resolve:async name=>({value:name==='DASHSCOPE_API_KEY'?'env-test':'wrong'}),readRecord:async()=>undefined};
  const settings=makeSettings(creds,{get:()=>DEFAULTS});assert.equal(await settings.secret(),'env-test');assert.deepEqual(await settings.get(),{...DEFAULTS,webSearchSupported:true,hasKey:true});
});
test('old settings default to search on; explicit opt-out is sticky and applies to the next Live session',async()=>{
  const {webSearch,...old}=DEFAULTS;const f=fixture({...old,voice:'Ethan'});
  assert.equal((await f.c('init')).settings.webSearch,true);await f.c('settings',{key:'dummy'});await f.c('start');
  assert.equal(f.remote().webSearch,true);assert.match(f.remote().instructions,/time-sensitive/);await f.c('stop');
  await f.c('settings',{webSearch:false});await f.c('settings',{region:'cn'});assert.equal((await f.c('init')).settings.voice,'Ethan');
  await f.c('start');assert.equal(f.remote().webSearch,false);assert.doesNotMatch(f.remote().instructions,/time-sensitive/);await f.close();
  assert.throws(()=>validateSettings({webSearch:'false'}));
});
test('assistant search evidence is kept with its caption when the session is saved',async()=>{
  const f=fixture();await f.c('settings',{key:'dummy'});await f.c('start');const remote=f.remote();
  remote.emit({type:'message',id:'assistant:a',role:'assistant',text:'News',final:true});
  const webSearch={count:1,sources:[{url:'https://example.com/',title:'Source'}]};
  remote.emit({type:'web-search',id:'assistant:a',webSearch});
  await f.c('stop');assert.deepEqual(f.turns[0].messages[0].webSearch,webSearch);
});
test('turn wait defaults on old settings, persists across patches and applies to the next call',async()=>{
  const {silenceDurationMs,...old}=DEFAULTS;const f=fixture(old);
  assert.equal((await f.c('init')).settings.silenceDurationMs,1300);
  await f.c('settings',{key:'dummy',silenceDurationMs:1700});await f.c('settings',{webSearch:false});
  await f.c('start');assert.equal(f.remote().silenceDurationMs,1700);
  await assert.rejects(f.c('settings',{silenceDurationMs:2300}),/请结束当前练习/);
  await f.c('stop');await f.c('settings',{silenceDurationMs:2300});await f.c('start');
  assert.equal(f.remote().silenceDurationMs,2300);await f.close();
  for(const invalid of [400,950,3001,'1300',null])assert.throws(()=>validateSettings({silenceDurationMs:invalid}),/断句等待/);
});
test('AI lookup model settings persist, validate as a pair, and clear back to the DSH default',async()=>{
  const f=fixture();
  const saved=await f.c('settings',{explainProvider:' codex ',explainModel:' gpt-6.3-astra ',explainReasoningEffort:' high '});
  assert.equal(saved.explainProvider,'codex');assert.equal(saved.explainModel,'gpt-6.3-astra');assert.equal(saved.explainReasoningEffort,'high');
  await f.c('settings',{voice:'Tina'});
  const init=await f.c('init');
  assert.equal(init.settings.explainProvider,'codex');assert.equal(init.settings.explainModel,'gpt-6.3-astra');assert.equal(init.settings.explainReasoningEffort,'high');
  const cleared=await f.c('settings',{explainProvider:'',explainModel:'',explainReasoningEffort:'high'});
  assert.equal(cleared.explainProvider,'');assert.equal(cleared.explainModel,'');assert.equal(cleared.explainReasoningEffort,'');
  assert.throws(()=>validateSettings({explainProvider:'codex'}),/Provider 和模型/);
  assert.throws(()=>validateSettings({explainModel:'gpt-6.3-astra'}),/Provider 和模型/);
  assert.throws(()=>validateSettings({explainProvider:123}),/格式不正确/);
  assert.throws(()=>validateSettings({explainProvider:'x'.repeat(201)}),/过长/);
  assert.equal(validateSettings({explainProvider:'',explainModel:'',explainReasoningEffort:'high'}).explainReasoningEffort,'');
});
test('old settings without AI lookup fields default to following DSH',async()=>{
  const {explainProvider,explainModel,explainReasoningEffort,...legacy}=DEFAULTS;
  const f=fixture(legacy);
  const s=(await f.c('init')).settings;
  assert.deepEqual([s.explainProvider,s.explainModel,s.explainReasoningEffort],['','','']);
});
test('AI lookup settings can be saved during a practice but connection settings stay locked',async()=>{
  const f=fixture();await f.c('settings',{key:'dummy'});await f.c('start');
  const s=await f.c('settings',{explainProvider:'codex',explainModel:'gpt-6.3-astra',explainReasoningEffort:'high'});
  assert.equal(s.explainModel,'gpt-6.3-astra');
  await assert.rejects(f.c('settings',{webSearch:false}),/请结束当前练习/);
  await assert.rejects(f.c('settings',{explainProvider:'codex',explainModel:'gpt-6.3-astra',voice:'Tina'}),/请结束当前练习/);
  await f.c('stop');
});
test('explain uses the saved manual model and falls back to the DSH default when cleared',async()=>{
  const calls=[];
  const f=fixture(DEFAULTS,{dictionary:{explain:async(...args)=>{calls.push(args);return {meaning:'ok'};}}});
  await f.c('explain',{word:'address',sentence:'Please address my concern.'});
  assert.equal(calls[0][3],undefined);
  await f.c('settings',{explainProvider:'codex',explainModel:'gpt-6.3-astra',explainReasoningEffort:'high'});
  await f.c('explain',{word:'address',sentence:'Please address my concern.'});
  assert.deepEqual(calls[1][3],{provider:'codex',model:'gpt-6.3-astra',reasoningEffort:'high'});
  await f.c('settings',{explainProvider:'',explainModel:'',explainReasoningEffort:''});
  await f.c('explain',{word:'address'});
  assert.equal(calls[2][3],undefined);
});
test('llmModels lists providers and models, isolates a broken provider, and returns the DSH default',async()=>{
  const ctx={get(name){
    if(name==='llm')return {
      listProviders(){return [{id:'codex',name:'Codex'},{id:'broken',name:'Broken'},{id:'deepseek',name:'DeepSeek'},{id:'codex',name:'Duplicate'}]},
      async listModels(id){
        if(id==='broken')throw Error('private upstream detail');
        if(id==='codex')return [{id:'gpt-6.3-astra',name:'GPT-6.3-Astra'},{id:'gpt-other',name:'Other'}];
        return [{id:'deepseek-v4.1-flash',name:'DeepSeek V4.1 Flash'}];
      }
    };
    if(name==='agentDefaultModel')return {currentSelection(){return {provider:'codex',model:'gpt-6.3-astra',reasoningEffort:'high'}}};
  }};
  const f=fixture(DEFAULTS,{ctx});
  const catalog=await f.c('llmModels');
  assert.deepEqual(catalog.providers,[
    {id:'codex',name:'Codex',models:[{id:'gpt-6.3-astra',name:'GPT-6.3-Astra'},{id:'gpt-other',name:'Other'}]},
    {id:'broken',name:'Broken',models:[]},
    {id:'deepseek',name:'DeepSeek',models:[{id:'deepseek-v4.1-flash',name:'DeepSeek V4.1 Flash'}]},
  ]);
  assert.deepEqual(catalog.default,{provider:'codex',model:'gpt-6.3-astra',reasoningEffort:'high'});
  assert.ok(!JSON.stringify(catalog).includes('private upstream detail'));
  const missing=fixture(DEFAULTS,{ctx:{get:()=>({listProviders(){throw Error('down')},listModels(){return []}})}});
  await assert.rejects(missing.c('llmModels'),/无法读取 DSH 模型目录/);
});
test('llmModelInfo returns supported efforts and rejects incomplete or failing lookups',async()=>{
  const ctx={get(name){if(name==='llm')return {async resolveModelInfo(provider,model){
    if(provider!=='codex'||model!=='gpt-6.3-astra')throw Error('private upstream detail');
    return {reasoning:{efforts:[{id:'low',name:'Low'},{id:'high',name:'High'},{id:'high',name:'Duplicate'}],defaultEffort:'high'}};
  }};}};
  const f=fixture(DEFAULTS,{ctx});
  assert.deepEqual(await f.c('llmModelInfo',{provider:'codex',model:'gpt-6.3-astra'}),{efforts:[{id:'low',name:'Low'},{id:'high',name:'High'}],defaultEffort:'high'});
  await assert.rejects(f.c('llmModelInfo',{provider:'codex',model:'bad'}),/无法读取此模型的推理强度选项/);
  await assert.rejects(f.c('llmModelInfo',{provider:'',model:'gpt-6.3-astra'}),/请选择 Provider 和模型/);
});
