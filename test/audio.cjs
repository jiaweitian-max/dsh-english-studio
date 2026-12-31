const test=require('node:test'),assert=require('node:assert/strict');
test('fragmented 44.1 and 48 kHz input produces exactly 25 PCM16 packets per second',async()=>{
  const {capturePCM,decodePCM}=await import('../src/audio.js');
  for(const rate of [44100,48000,16000]){const sent=[],vol=[];const c=capturePCM(rate,b=>sent.push(b),v=>vol.push(v));let n=0;while(n<rate){const size=Math.min(128,rate-n);c.push(new Float32Array(size).fill(-.5));n+=size;}
    assert.equal(sent.length,25);assert.equal(Buffer.from(sent[0],'base64').length,1280);assert.equal(decodePCM(sent[0])[0],-.5);assert.ok(vol.every(v=>v>=0&&v<=1));}
});
test('muting discards partial capture, decoding checks alignment and sign',async()=>{
  const {capturePCM,decodePCM}=await import('../src/audio.js');const sent=[];const c=capturePCM(16000,x=>sent.push(x));c.push(new Float32Array(400).fill(1));c.reset();c.push(new Float32Array(640).fill(-1));assert.equal(sent.length,1);assert.equal(decodePCM(sent[0])[0],-1);
  assert.throws(()=>decodePCM('AA=='));assert.equal(decodePCM('/38=')[0],32767/32768);assert.throws(()=>capturePCM(8000,()=>{}));
});
test('audio graph chooses the fallback, schedules native 24k audio, releases the device once',async()=>{
  const {openAudio}=await import('../src/audio.js');const node=()=>({connect(){},disconnect(){}});let stopped=0,ctxClosed=0,plays=[],stops=0,processor,frames=[];
  const track={enabled:true,stop(){stopped++}};const media={getTracks:()=>[track],getAudioTracks:()=>[track]};
  class AC{constructor(){this.sampleRate=48000;this.destination=node();this.currentTime=3;}resume(){return Promise.resolve()}createMediaStreamSource(){return node()}createGain(){return {...node(),gain:{value:1}}}createScriptProcessor(){return processor=node()}
    createBuffer(ch,n,rate){assert.equal(ch,1);assert.equal(rate,48000);return {copyToChannel(){},duration:n/rate}}createBufferSource(){return {...node(),start(at){plays.push(at)},stop(){stops++}}}async close(){ctxClosed++}}
  const originals=new Map();function set(k,v){originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value:v,configurable:true});}
  set('AudioContext',AC);set('navigator',{mediaDevices:{getUserMedia:async()=>media}});
  try{const audio=await openAudio({onChunk:x=>frames.push(x),onError:e=>assert.fail(e)});const event={inputBuffer:{getChannelData:()=>new Float32Array(1920)}};processor.onaudioprocess(event);audio.mute(true);processor.onaudioprocess(event);assert.equal(frames.length,1);assert.equal(track.enabled,false);audio.mute(false);assert.equal(track.enabled,true);
    audio.play(Buffer.alloc(12004).toString('base64'));assert.ok(plays.length>=2);assert.ok(plays[1]>plays[0]);audio.stopPlayback();assert.equal(stops,plays.length);await audio.close();await audio.close();assert.equal(stopped,1);assert.equal(ctxClosed,1);assert.equal(processor.onaudioprocess,null);
  }finally{for(const [key,desc] of originals){if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key];}}
});
test('playback-only mode skips getUserMedia and still schedules playback cleanly',async()=>{
  const {openAudio}=await import('../src/audio.js');const node=()=>({connect(){},disconnect(){}});let ctxClosed=0,plays=[],stops=0,micAsked=0;
  class AC{constructor(){this.sampleRate=48000;this.destination=node();this.currentTime=1;this.state='running';}resume(){return Promise.resolve()}
    createBuffer(ch,n,rate){return {copyToChannel(){},duration:n/rate}}createBufferSource(){return {...node(),start(at){plays.push(at)},stop(){stops++}}}async close(){ctxClosed++}}
  const originals=new Map();function set(k,v){originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value:v,configurable:true});}
  set('AudioContext',AC);set('navigator',{mediaDevices:{getUserMedia:async()=>{micAsked++;throw Object.assign(Error('denied'),{name:'NotAllowedError'});}}});
  try{
    const audio=await openAudio({playbackOnly:true,onError:e=>assert.fail(e)});
    assert.equal(micAsked,0);assert.equal(audio.playbackOnly,true);
    audio.play(Buffer.alloc(12004).toString('base64'));assert.ok(plays.length>=2);
    audio.mute(true);audio.stopPlayback();assert.equal(stops,plays.length);
    await audio.close();assert.equal(ctxClosed,1);
    await assert.rejects(openAudio({playbackOnly:false}),/麦克风权限未开启.*无麦文字练习/);
  }finally{for(const [key,desc] of originals){if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key];}}
});

async function player(options={}){
  const {createPlaybackQueue}=await import('../src/audio.js');
  const ctx=new EventTarget(),notices=[],scheduled=[],timers=new Map();let seq=0;
  ctx.sampleRate=options.sampleRate||24000;
  Object.assign(ctx,{currentTime:0,state:'running',destination:{},createBuffer(ch,size,rate){assert.equal(rate,ctx.sampleRate);return {duration:size/rate,copyToChannel(samples){this.samples=options.recordSamples?samples:undefined;}};},createBufferSource(){return {connect(){},disconnect(){},start(at){scheduled.push({at,src:this});},stop(){this.stopped=true;}};}});
  const queue=createPlaybackQueue(ctx,{maxBufferBytes:options.maxBufferBytes,onNotice:x=>notices.push(x),setTimer:fn=>{timers.set(++seq,fn);return seq;},clearTimer:id=>timers.delete(id)});
  const advance=()=>{
    ctx.currentTime+=.1;
    for(const {at,src} of scheduled){if(!src.stopped&&src.onended&&at+src.buffer.duration<=ctx.currentTime){const end=src.onended;src.onended=null;end();}}
    for(const [id,fn] of [...timers]){timers.delete(id);fn();}
  };
  return {ctx,queue,notices,scheduled,timers,advance,chunk:Buffer.alloc(48000).toString('base64')};
}

test('a 25-second burst is scheduled incrementally and plays fully after response.done',async()=>{
  const {queue,notices,scheduled,timers,advance,chunk}=await player();
  try{
    for(let i=0;i<25;i++)queue.enqueue(chunk);
    assert.ok(scheduled.length<5);assert.deepEqual(notices,[]);queue.finishTurn();
    for(let i=0;i<270;i++)advance();
    assert.equal(scheduled.length,100);assert.equal(timers.size,0);
    for(let i=1;i<scheduled.length;i++)assert.ok(Math.abs(scheduled[i].at-scheduled[i-1].at-.25)<1e-6);
  }finally{queue.dispose();}
});

test('oversized replies are bounded, notify once, and explicit interruption drops stale queued audio',async()=>{
  const {queue,notices,scheduled,timers,advance,chunk}=await player({maxBufferBytes:2*48000});
  try{
    for(let i=0;i<100;i++)queue.enqueue(chunk);
    assert.deepEqual(notices,['backlog']);
    queue.stop();assert.equal(timers.size,0);const old=scheduled.length;
    for(let i=0;i<20;i++)advance();assert.equal(scheduled.length,old);
    queue.enqueue('AA==');queue.enqueue('AA==');assert.deepEqual(notices,['backlog','chunk']);
    queue.enqueue(chunk);assert.ok(scheduled.length>old);
  }finally{queue.dispose();}
});

test('two minutes of bursty short frames play sample-perfect without gaps or truncation',async()=>{
  const {queue,notices,scheduled,timers,advance}=await player({recordSamples:true});
  const rate=24000,seconds=120,frameSamples=480,ramp=Math.round(rate*.004);
  const expected=i=>(i%65536)-32768;
  const data=Buffer.alloc(frameSamples*2);
  try{
    for(let n=0;n<seconds*rate;n+=frameSamples){
      for(let i=0;i<frameSamples;i++)data.writeInt16LE(expected(n+i),i*2);
      queue.enqueue(data.toString('base64'));
    }
    queue.finishTurn();assert.deepEqual(notices,[]);assert.ok(scheduled.length<=32);
    for(let i=0;i<seconds*10+10;i++)advance();
    let index=0,cursor=scheduled[0].at;
    for(const {at,src:{buffer}} of scheduled){
      assert.ok(Math.abs(at-cursor)<1e-6);
      for(const sample of buffer.samples){const i=index++;const want=expected(i)/32768*(i<ramp?i/ramp:1);if(Math.abs(sample-want)>1e-7)assert.fail(`sample mismatch at ${i}`);}
      cursor+=buffer.duration;
    }
    assert.equal(index,seconds*rate);assert.equal(timers.size,0);assert.deepEqual(notices,[]);
  }finally{queue.dispose();}
});

test('a suspended playback clock does not schedule a burst until it resumes',async()=>{
  const {ctx,queue,scheduled,advance,chunk}=await player();
  try{
    ctx.state='suspended';queue.enqueue(chunk);assert.equal(scheduled.length,0);
    ctx.state='running';ctx.dispatchEvent(new Event('statechange'));assert.ok(scheduled.length>0);
    for(let i=0;i<20;i++)advance();assert.equal(scheduled.length,4);
  }finally{queue.dispose();}
});

test('48 kHz playback resamples the stream continuously and has no page-boundary discontinuity',async()=>{
  const {queue,scheduled,advance}=await player({sampleRate:48000,recordSamples:true});
  try{
    const frames=480, chunks=3, data=Buffer.alloc(frames*2);
    const input=[];
    for(let c=0;c<chunks;c++){
      for(let i=0;i<frames;i++){const v=Math.round(Math.sin((input.length+i)*.071)*20000);data.writeInt16LE(v,i*2);input.push(v/32768);}
      queue.enqueue(data.toString('base64'));
    }
    queue.finishTurn();
    for(let i=0;i<50;i++)advance();
    const out=[];for(const {src:{buffer}} of scheduled)out.push(...buffer.samples);
    assert.ok(scheduled.length>1);
    assert.equal(out.length,(input.length-1)*2+1);
    const ramp=Math.round(48000*.004);
    for(let j=ramp;j<out.length;j++){
      const p=j/2,i=Math.floor(p),f=p-i;
      const want=input[i]+(input[Math.min(i+1,input.length-1)]-input[i])*f;
      if(Math.abs(out[j]-want)>1e-7)assert.fail(`boundary/interpolation mismatch at ${j}`);
    }
  }finally{queue.dispose();}
});
