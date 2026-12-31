const test=require('node:test'),assert=require('node:assert/strict'),{EventEmitter}=require('node:events');
const {createLive,endpoint}=require('../live.cjs');
function wire(options={}){let sock;class Mock extends EventEmitter{constructor(url,opts){super();Object.assign(this,{url,opts,readyState:1,frames:[],bufferedAmount:0});sock=this;}send(x){this.frames.push(JSON.parse(x));}close(){this.readyState=3;}}
 const events=[];const ctl=createLive({key:'sk-testfixture',region:'cn',voice:'Tina',model:'qwen3.5-omni-flash-realtime',emit:e=>events.push(e),...options},Mock);return {ctl,sock,events,push:e=>sock.emit('message',Buffer.from(JSON.stringify(e)))};}
test('native Live handshake, no pre-ready audio, input transcript previews are replaced, assistant audio is delivered',()=>{
 const f=wire();try{f.ctl.audio('AAA=');assert.equal(f.sock.frames.length,0);f.push({type:'session.created'});assert.equal(f.sock.frames[0].session.input_audio_transcription.model,'qwen3-asr-flash-realtime');f.push({type:'session.updated'});f.ctl.audio('AAA=');assert.equal(f.sock.frames[1].type,'input_audio_buffer.append');
 f.push({type:'input_audio_buffer.speech_started',item_id:'u'});f.push({type:'conversation.item.input_audio_transcription.delta',item_id:'u',text:'Hel',stash:'lo'});f.push({type:'conversation.item.input_audio_transcription.completed',item_id:'u',transcript:'Hello!'});
 f.push({type:'response.created',response:{id:'r'}});f.push({type:'response.audio.delta',response_id:'r',item_id:'a',delta:'AQI='});f.push({type:'response.audio_transcript.delta',item_id:'a',delta:'Hi'});f.push({type:'response.audio_transcript.done',item_id:'a',transcript:'Hi!'});assert.equal(f.events.find(e=>e.type==='audio').data,'AQI=');assert.deepEqual(f.events.filter(e=>e.type==='message'&&e.final).map(e=>[e.role,e.text]),[['user','Hello!'],['assistant','Hi!']]);}finally{f.ctl.close();}});
test('barge-in discards canceled audio and text submission waits for cancellation before opening next response',()=>{
 const f=wire();try{f.push({type:'session.updated'});f.push({type:'response.created',response:{id:'r'}});f.push({type:'input_audio_buffer.speech_started',item_id:'u'});f.push({type:'response.audio.delta',response_id:'r',delta:'ignored'});f.ctl.text('Say that again.');assert.equal(f.events.filter(e=>e.type==='audio').length,0);assert.deepEqual(f.sock.frames.map(x=>x.type),['response.cancel','conversation.item.create']);f.push({type:'response.done',response:{id:'r',status:'cancelled'}});assert.equal(f.sock.frames.at(-1).type,'response.create');assert.equal(f.events.filter(e=>e.text==='Say that again.').length,1);}finally{f.ctl.close();}});
test('pause/cancel race with an already-finished response never drops the live session',()=>{
 const f=wire();try{f.push({type:'session.updated'});f.push({type:'response.created',response:{id:'r1'}});f.ctl.interrupt();f.push({type:'response.done',response:{id:'r1',status:'cancelled'}});f.push({type:'error',error:{code:'response_cancel_error',message:'Cannot cancel response: there is no active response'}});assert.equal(f.events.some(e=>e.type==='closed'),false);assert.equal(f.events.some(e=>e.type==='error'),false);const before=f.sock.frames.length;f.ctl.audio('AQI=');assert.equal(f.sock.frames.length,before+1);}finally{f.ctl.close();}});
test('endpoints are restricted by region, provider errors redact secrets and close exactly once',()=>{
 assert.match(endpoint({region:'sg',model:'qwen3.5-omni-flash-realtime'}),/^wss:\/\/dashscope-intl\.aliyuncs\.com\//);assert.throws(()=>endpoint({model:'qwen3.8-omni-flash-realtime',region:'sg',workspace:'xxx'}));const f=wire();f.push({type:'error',error:{message:'refused sk-testfixture'}});f.ctl.close();assert.equal(f.events.filter(e=>e.type==='closed').length,1);assert.ok(!JSON.stringify(f.events).includes('sk-testfixture'));
});
test('native search on by default without forcing searches; unsupported models and opt-out omit it',()=>{
 for(const [opts,on] of [[{},true],[{model:'qwen3.8-omni-flash-realtime',workspace:'llm-test'},true],[{webSearch:false},false],[{model:'qwen3-omni-flash-realtime-2025-09-15'},false]]){
  const f=wire(opts);try{f.push({type:'session.created'});const session=f.sock.frames[0].session;
   if(on){assert.equal(session.enable_search,true);assert.deepEqual(session.search_options,{enable_source:true});}else{assert.equal(session.enable_search,undefined);assert.equal(session.search_options,undefined);}
  }finally{f.ctl.close();}
 }
});
test('server VAD receives the selected wait without disabling streaming or search',()=>{
 for(const [options,ms] of [[{},1300],[{silenceDurationMs:500},500],[{silenceDurationMs:3000},3000],[{silenceDurationMs:950},1300]]){
  const f=wire(options);try{
   f.push({type:'session.created'});const session=f.sock.frames[0].session;
   assert.deepEqual(session.turn_detection,{type:'server_vad',silence_duration_ms:ms});
   assert.equal(session.input_audio_transcription.model,'qwen3-asr-flash-realtime');assert.equal(session.enable_search,true);
  }finally{f.ctl.close();}
 }
});
test('response usage marks only its own caption, excludes cancelled turns and filters source URLs',()=>{
 const f=wire();try{
  const usage=count=>({plugins:{search:{count,strategy:'agent'}}});
  const start=id=>{f.push({type:'response.created',response:{id}});f.push({type:'response.audio_transcript.done',response_id:id,item_id:'a-'+id,transcript:'Here is the latest news: https://invented.invalid.'});};
  start('r0');f.push({type:'response.done',response:{id:'r0',usage:usage(0)}});
  start('r1');f.push({type:'response.done',response:{id:'r1',usage:usage(2),search_info:{search_results:[{url:'https://example.com/article',title:'News'},{url:'javascript:alert(1)'},{url:'https://example.com/article'},{url:'https://name:secret@example.com/'}]}}});
  start('r2');f.push({type:'response.done',response:{id:'r2',usage:usage(1)}});
  start('r3');f.ctl.interrupt();f.push({type:'response.done',response:{id:'r3',usage:usage(1)}});
  assert.deepEqual(f.events.filter(e=>e.type==='web-search'),[
    {type:'web-search',id:'assistant:a-r1',webSearch:{count:2,sources:[{url:'https://example.com/article',title:'News'}]}},
    {type:'web-search',id:'assistant:a-r2',webSearch:{count:1,sources:[]}},
  ]);
 }finally{f.ctl.close();}
});
