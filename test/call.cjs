'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');

test('floating window follows root navigation, not the workbench lifecycle',async()=>{
  const {showFloatingCall}=await import('../src/call.js');
  for(const phase of ['permission','connecting','live','paused','stopping']){
    assert.equal(showFloatingCall(false,{phase}),true);assert.equal(showFloatingCall(true,{phase}),false);
  }
  assert.equal(showFloatingCall(false,{phase:'idle',saveFailed:false}),false);
  assert.equal(showFloatingCall(false,{phase:'idle',callError:'Disconnected'}),true);
  assert.equal(showFloatingCall(false,{phase:'idle',saveFailed:true}),true);
});

async function fixture(t, options={}){
  const {createCall}=await import('../src/call.js');
  const sent=[],played=[],muting=[];
  const saved={memory:{profile:{},sessions:[]},settings:{hasKey:true}};
  let onEvent,onDisconnect,mic,closes=0,deviceCloses=0,dials=0,clock=0;
  const channel={
    async request(type,payload){sent.push({type,payload});return type==='init'?saved:options.request?.(type,payload);},
    send(type,payload){sent.push({type,payload});},
    close(){++closes;},
  };
  const device={close:()=>{++deviceCloses;},stopPlayback(){},play:data=>played.push(data),mute:value=>muting.push(value)};
  const call=createCall({}, {t:x=>x,defaults:{hasKey:false},empty:saved.memory,
    dial:async(_,ev,disconnected)=>{++dials;onEvent=ev;onDisconnect=disconnected;return channel;},
    capture:input=>{mic=input;return options.capture?options.capture(device):Promise.resolve(device);},now:()=>clock,page:options.page});
  t.after(call.dispose);
  return {call,sent,played,muting,emit:e=>onEvent(e),disconnect:error=>onDisconnect(error),chunk:x=>mic.onChunk(x),playbackNotice:x=>mic.onPlaybackNotice(x),advance:ms=>{clock+=ms;},counts:()=>({closes,deviceCloses,dials})};
}

test('leaving a view and returning keeps one call, audio and both sides of the transcript',async t=>{
  const f=await fixture(t);let pageSnapshot,overlaySnapshot;
  const unmount=f.call.subscribe(()=>{pageSnapshot=f.call.getSnapshot();});
  await Promise.all([f.call.ensureConnected(),f.call.ensureConnected()]);
  await f.call.start({topic:'Interview'});f.emit({type:'ready'});
  f.emit({type:'message',id:'u',role:'user',text:'Can you hear me?',final:true});
  assert.equal(pageSnapshot.phase,'live');unmount();
  const leaveOverlay=f.call.subscribe(()=>{overlaySnapshot=f.call.getSnapshot();});
  f.chunk('frame1');f.emit({type:'audio',data:'audio1'});
  f.emit({type:'message',id:'a',role:'assistant',text:'Yes.',final:true});
  f.emit({type:'web-search',id:'a',webSearch:{count:1,sources:[]}});
  assert.deepEqual(overlaySnapshot.messages.map(m=>m.role),['user','assistant']);
  assert.equal(overlaySnapshot.messages[1].webSearch.count,1);
  assert.deepEqual(f.played,['audio1']);assert.equal(f.sent.at(-1).payload.data,'frame1');
  leaveOverlay();await f.call.ensureConnected();
  assert.equal(f.call.getSnapshot().messages.length,2);
  assert.deepEqual(f.counts(),{closes:0,deviceCloses:0,dials:1});
  await f.call.end();assert.equal(f.call.getSnapshot().phase,'idle');assert.equal(f.counts().deviceCloses,1);
  assert.equal(f.sent.filter(x=>x.type==='start').length,1);assert.equal(f.sent.filter(x=>x.type==='stop').length,1);
});

test('pause gates audio, excludes pause time from the clock, and restores previous mic state',async t=>{
  const f=await fixture(t);await f.call.ensureConnected();await f.call.start({topic:'Warm-up'});f.emit({type:'ready'});
  f.call.mute();f.advance(1400);f.call.pause();f.advance(5000);
  f.chunk('ignored');f.emit({type:'audio',data:'ignored'});
  assert.equal(f.call.getSnapshot().elapsed,1);assert.equal(f.call.getSnapshot().phase,'paused');assert.equal(f.played.length,0);
  f.call.resume();assert.equal(f.call.getSnapshot().muted,true);f.chunk('muted');
  assert.ok(!f.sent.some(x=>x.type==='audio'));assert.deepEqual(f.muting,[true,true,true]);
  f.call.mute();f.chunk('resumed');assert.equal(f.sent.at(-1).payload.data,'resumed');
  f.advance(1000);await f.call.end();assert.equal(f.call.getSnapshot().elapsed,2);
});

test('lost connection closes audio and shows why; plugin dispose or late permissions cannot leave capture running',async t=>{
  const a=await fixture(t);await a.call.ensureConnected();await a.call.start();a.emit({type:'ready'});
  a.disconnect(Error('Connection lost'));assert.equal(a.call.getSnapshot().phase,'idle');assert.equal(a.call.getSnapshot().callError,'Connection lost');assert.equal(a.counts().deviceCloses,1);
  a.call.dismissNotice();assert.equal(a.call.getSnapshot().callError,null);
  let finishPermission;const b=await fixture(t,{capture:device=>new Promise(resolve=>{finishPermission=()=>resolve(device);})});
  await b.call.ensureConnected();const started=b.call.start();b.call.dispose();finishPermission();await started;
  assert.deepEqual(b.counts(),{closes:1,deviceCloses:1,dials:1});assert.ok(!b.sent.some(x=>x.type==='start'));
});

test('failed save keeps subtitles and retries on the same channel without a new call',async t=>{
  let attempts=0;
  const f=await fixture(t,{request:type=>{if(type==='stop'&&++attempts===1)throw Error('Save failed');}});
  await f.call.ensureConnected();await f.call.start();f.emit({type:'ready'});
  f.emit({type:'message',id:'a',role:'assistant',text:'Keep this.',final:true});
  await f.call.end();assert.equal(f.call.getSnapshot().saveFailed,true);assert.equal(f.call.getSnapshot().messages[0].text,'Keep this.');
  await f.call.retrySave();assert.equal(f.call.getSnapshot().saveFailed,false);assert.equal(f.call.getSnapshot().callError,null);
  assert.equal(f.counts().dials,1);
});

test('a disconnected save cannot be retried on a new gateway',async t=>{
  const f=await fixture(t,{request:type=>{if(type==='stop')throw Error('Save failed');}});
  await f.call.ensureConnected();await f.call.start();f.emit({type:'ready'});await f.call.end();
  assert.equal(f.call.getSnapshot().saveFailed,true);f.disconnect(Error('Connection lost'));
  assert.equal(f.call.getSnapshot().saveFailed,false);assert.match(f.call.getSnapshot().callError,/可能未保存/);
  await f.call.ensureConnected();await f.call.retrySave();assert.equal(f.sent.filter(x=>x.type==='stop').length,1);
});

test('document hide closes capture and a browser cache restore never restarts a call',async t=>{
  const page=new EventTarget();const f=await fixture(t,{page});
  await f.call.ensureConnected();await f.call.start();f.emit({type:'ready'});
  page.dispatchEvent(new Event('pagehide'));assert.equal(f.call.getSnapshot().phase,'idle');
  assert.deepEqual(f.counts(),{closes:1,deviceCloses:1,dials:1});
  page.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));await f.call.ensureConnected();
  assert.equal(f.call.getSnapshot().phase,'idle');assert.equal(f.counts().dials,2);
  assert.equal(f.sent.filter(x=>x.type==='start').length,1);
});

test('playback backlog is a notice, never stops the call or stops capturing captions and speech',async t=>{
  const f=await fixture(t);await f.call.ensureConnected();await f.call.start();f.emit({type:'ready'});
  f.playbackNotice('backlog');const state=f.call.getSnapshot();
  assert.equal(state.phase,'live');assert.equal(state.callError,null);assert.match(state.notice.text,/通话可继续/);
  assert.equal(f.counts().deviceCloses,0);assert.ok(!f.sent.some(x=>x.type==='stop'));
  f.emit({type:'message',id:'a',role:'assistant',text:'Still here',final:true});f.chunk('more input');
  assert.equal(f.call.getSnapshot().messages[0].text,'Still here');assert.equal(f.sent.at(-1).payload.data,'more input');
});

test('playback-only Listen & type mode skips mic muting, plays partner audio, and resets mode on end',async t=>{
  const captureInputs=[];
  const {createCall}=await import('../src/call.js');
  const played=[],sent=[],muting=[];
  let onEvent;
  const channel={async request(type,payload){sent.push({type,payload});return type==='init'?{memory:{profile:{},sessions:[]},settings:{hasKey:true}}:null;},send(type,payload){sent.push({type,payload});},close(){}};
  const device={close(){},stopPlayback(){},play:d=>played.push(d),mute:v=>muting.push(v)};
  const call=createCall({},{t:x=>x,defaults:{hasKey:false},empty:{profile:{},sessions:[]},dial:async(_,ev)=>{onEvent=ev;return channel;},capture:input=>{captureInputs.push(input);return Promise.resolve(device);}});
  t.after(call.dispose);
  await call.ensureConnected();
  await call.start({topic:'Daily',playbackOnly:true});
  assert.equal(captureInputs[0].playbackOnly,true);
  assert.equal(call.getSnapshot().inputMode,'text');
  onEvent({type:'ready'});
  call.mute();assert.equal(muting.length,0);
  await call.sendText('Hello!');assert.equal(sent.at(-1).type,'text');
  onEvent({type:'audio',data:'pcm1'});assert.deepEqual(played,['pcm1']);
  await call.end();assert.equal(call.getSnapshot().inputMode,'voice');
});
