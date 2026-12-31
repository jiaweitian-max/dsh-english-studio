// Mono PCM16LE, 16 kHz uplink in 40 ms packets; the Qwen audio stream is
// 24 kHz on playback. No audio is written to the file system or browser store.
export function capturePCM(inputRate, emit, level) {
  if (!Number.isFinite(inputRate)||inputRate<16000) throw Error('当前麦克风采样率不支持实时语音。');
  const ratio=inputRate/16000, packet=new Uint8Array(1280);
  let fill=0, weight=0, accumulator=0;
  return {
    reset(){fill=0;weight=0;accumulator=0;},
    push(floats){
      if(!floats?.length)return;
      let sq=0;
      for (let i=0;i<floats.length;i++) {
        const x=Math.max(-1,Math.min(1,Number(floats[i])||0));sq+=x*x;
        let width=1;
        while(width>1e-9){const part=Math.min(width,ratio-weight); accumulator+=x*part;weight+=part;width-=part;
          if(weight>=ratio-1e-9){const avg=accumulator/ratio;const v=Math.max(-32768,Math.min(32767,Math.round(avg*(avg<0?32768:32767))));packet[fill++]=v&255;packet[fill++]=(v>>8)&255;weight=0;accumulator=0;
            if(fill===packet.length){fill=0;emit(btoa(String.fromCharCode(...packet)));}
          }
        }
      }
      level?.(Math.min(1,Math.sqrt(sq/floats.length)*3));
    }
  };
}
function pcmBytes(base64){
  if(typeof base64!=='string'||base64.length>4*1024*1024)throw Error('语音分块格式无效。');
  const bytes=atob(base64);
  if(bytes.length%2)throw Error('收到不完整的语音样本。');
  return bytes;
}
function pcm16(bytes,i){const v=bytes.charCodeAt(i)|(bytes.charCodeAt(i+1)<<8);return (v<<16)>>16;}
export function decodePCM(base64){
  const bytes=pcmBytes(base64);
  const samples=new Float32Array(bytes.length/2);
  for(let i=0;i<samples.length;i++)samples[i]=pcm16(bytes,2*i)/32768;
  return samples;
}

// Generation can run faster than real-time playback. Keep the unscheduled
// PCM in compact fixed-size pages (not one allocation per network frame).
// Qwen emits 24 kHz PCM, but each Web Audio buffer must be created at the
// device's context rate. Splitting 24 kHz buffers and letting Web Audio
// resample each block separately introduces an edge discontinuity (a click)
// at every block boundary. Resample the stream once, continuously, before
// splitting it into context-rate pages.
const PLAYBACK_INPUT_RATE=24000;
const PLAYBACK_BLOCK_SECONDS=.25;
const PLAYBACK_AHEAD=.75;
const PLAYBACK_START=.075;
const PLAYBACK_BYTES=32*1024*1024;
export function createPlaybackQueue(ctx,{onNotice,setTimer=setTimeout,clearTimer=clearTimeout,maxBufferBytes=PLAYBACK_BYTES}={}){
  const outputRate=Number.isFinite(ctx.sampleRate)&&ctx.sampleRate>0?ctx.sampleRate:48000;
  const ratio=outputRate/PLAYBACK_INPUT_RATE;
  const blockSamples=Math.max(1,Math.round(outputRate*PLAYBACK_BLOCK_SECONDS));
  let pending=[];
  const playing=new Set();
  let next=0,head=0,queued=0,timer=null,skip=false,chunkWarned=false,disposed=false;
  let input=[]; // unconsumed 24 kHz samples, as normalized floats
  let base=0; // global input index of input[0]
  let outIndex=0; // next output sample position in input-sample units
  let fadeInPending=true;
  function resetResampler(){input=[];base=0;outIndex=0;}
  function pushOutput(value){
    let page=pending.at(-1);
    if(!page||page.used===blockSamples){page={samples:new Float32Array(blockSamples),used:0,read:0};pending.push(page);}
    page.samples[page.used++]=value;queued++;
  }
  function flushInput(){
    if(!input.length)return;
    const lastIndex=base+input.length-1;
    while(true){
      const pos=outIndex/ratio;
      if(pos>lastIndex+1e-9)break;
      const i=Math.floor(pos), frac=pos-i;
      const a=input[i-base];
      const b=i+1<=lastIndex?input[i+1-base]:a;
      pushOutput(a+(b-a)*frac);
      outIndex++;
    }
    const keep=Math.floor(outIndex/ratio)-base;
    if(keep>0){input=input.slice(keep);base+=keep;}
  }
  function clear(){
    if(timer!==null)clearTimer(timer);timer=null;
    pending=[];head=0;queued=0;next=0;
    resetResampler();fadeInPending=true;
    for(const src of playing){src.onended=null;try{src.stop();}catch{}try{src.disconnect();}catch{}}
    playing.clear();
  }
  function finishTurn(){skip=false;chunkWarned=false;resetResampler();}
  function stop(){clear();finishTurn();}
  function pump(){
    if(timer!==null)clearTimer(timer);timer=null;
    if(disposed||ctx.state==='suspended'||ctx.state==='interrupted'||ctx.state==='closed')return;
    try{
      const now=ctx.currentTime;
      if(next<=now){next=now+PLAYBACK_START;fadeInPending=true;}
      while(queued&&next<now+PLAYBACK_AHEAD&&playing.size<32){
        const length=Math.min(blockSamples,queued);
        const b=ctx.createBuffer(1,length,outputRate);
        const buffer=new Float32Array(length);
        for(let written=0;written<length;){
          const page=pending[head];const part=Math.min(length-written,page.used-page.read);
          for(let i=0;i<part;i++)buffer[written+i]=page.samples[page.read+i];
          written+=part;page.read+=part;queued-=part;
          if(page.read===page.used){pending[head++]=null;}
        }
        if(!queued){pending=[];head=0;}
        else if(head>=256&&head*2>=pending.length){pending=pending.slice(head);head=0;}
        if(fadeInPending){
          const ramp=Math.min(length,Math.max(1,Math.round(outputRate*.004)));
          for(let i=0;i<ramp;i++)buffer[i]*=i/ramp;
          fadeInPending=false;
        }
        b.copyToChannel(buffer,0);
        const src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);playing.add(src);
        src.onended=()=>{playing.delete(src);try{src.disconnect();}catch{}};
        src.start(next);next+=b.duration;
      }
      if(queued)timer=setTimer(pump,100);
    }catch{
      clear();if(!skip)onNotice?.('device');skip=true;
    }
  }
  ctx.addEventListener?.('statechange',pump);
  return {
    enqueue(base64){
      if(disposed||skip)return;
      let bytes;
      try{bytes=pcmBytes(base64);}catch{if(!chunkWarned){chunkWarned=true;onNotice?.('chunk');}return;}
      if(!bytes.length)return;
      if(queued*(2/ratio)+input.length*2+bytes.length>maxBufferBytes){
        skip=true;onNotice?.('backlog');return;
      }
      for(let i=0;i<bytes.length;i+=2)input.push(pcm16(bytes,i)/32768);
      flushInput();
      if(timer===null)pump();
    },
    // A completed model response may still have plenty of playable audio.
    finishTurn,
    stop,
    dispose(){disposed=true;ctx.removeEventListener?.('statechange',pump);stop();},
  };
}

const recorderCode=`class EnglishStudioTap extends AudioWorkletProcessor {
  constructor(){super();this.buf=new Float32Array(2048);this.pos=0;}
  process(inputs){const f=inputs[0]?.[0];if(f){let i=0;while(i<f.length){const n=Math.min(this.buf.length-this.pos,f.length-i);this.buf.set(f.subarray(i,i+n),this.pos);i+=n;this.pos+=n;if(this.pos===this.buf.length){const b=this.buf;this.buf=new Float32Array(2048);this.pos=0;this.port.postMessage(b,[b.buffer]);}}}return true;}}
registerProcessor('english-studio-tap',EnglishStudioTap);`;
export async function openAudio({onChunk,onLevel,onError,onPlaybackNotice,playbackOnly=false}){
  const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!AC)throw Error('当前页面无法播放实时语音，请使用本机 DSH 工作台或 Chrome 浏览器。');
  if(!playbackOnly&&!globalThis.navigator?.mediaDevices?.getUserMedia)throw Error('当前页面无法打开麦克风，请使用本机 DSH 工作台。');
  const ctx=new AC({latencyHint:'interactive'});let media,input,tap,gain,ended=false,muted=false;
  const playback=createPlaybackQueue(ctx,{onNotice:onPlaybackNotice});
  const doc=globalThis.document;
  const ensureRunning=()=>{if(!ended&&(ctx.state==='suspended'||ctx.state==='interrupted'))ctx.resume?.().catch(()=>{});};
  const handleVisibility=()=>{if(doc?.visibilityState==='visible')ensureRunning();};
  doc?.addEventListener?.('visibilitychange',handleVisibility);
  const play=base64=>{ensureRunning();playback.enqueue(base64);};
  async function close(){if(ended)return;ended=true;playback.dispose();
    doc?.removeEventListener?.('visibilitychange',handleVisibility);
    for(const track of media?.getTracks()||[]){track.onended=null;track.stop();}
    if(tap?.port){tap.port.onmessage=null;tap.port.close();}if(tap&&'onaudioprocess' in tap)tap.onaudioprocess=null;
    for(const n of [input,tap,gain])try{n?.disconnect();}catch{}
    if(ctx.state!=='closed')await ctx.close().catch(()=>{});
  }
  function fault(err){if(ended)return;void close();onError?.(err instanceof Error?err:new Error('音频设备出现异常。'));}
  try{
    // Both operations start in the original user gesture, before any await.
    const active=ctx.resume();active.catch(()=>{});
    if(playbackOnly){
      await active;
      return {close,stopPlayback:playback.stop,finishPlaybackTurn:playback.finishTurn,play,mute(){},playbackOnly:true};
    }
    media=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    await active;
    const packed=capturePCM(ctx.sampleRate,onChunk,onLevel);
    function receive(x){if(!ended&&!muted)try{packed.push(x);}catch(e){fault(e);}}
    input=ctx.createMediaStreamSource(media);gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
    if(ctx.audioWorklet&&globalThis.AudioWorkletNode){const url=URL.createObjectURL(new Blob([recorderCode],{type:'text/javascript'}));
      try{await ctx.audioWorklet.addModule(url);tap=new AudioWorkletNode(ctx,'english-studio-tap',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});tap.port.onmessage=e=>receive(e.data);tap.onprocessorerror=()=>fault(Error('麦克风音频处理已中断，请重新连接。'));}catch{/* Some Desktop CSPs do not allow blob modules. */}finally{URL.revokeObjectURL(url);}
    }
    if(!tap){tap=ctx.createScriptProcessor(2048,1,1);tap.onaudioprocess=e=>receive(e.inputBuffer.getChannelData(0));}
    for(const track of media.getAudioTracks())track.onended=()=>fault(Error('麦克风已断开，请检查输入设备后重连。'));
    input.connect(tap);tap.connect(gain);
    return {close,stopPlayback:playback.stop,finishPlaybackTurn:playback.finishTurn,play,playbackOnly:false,
      mute(value){if(ended)return;muted=!!value;packed.reset();for(const tr of media.getAudioTracks())tr.enabled=!muted;if(muted)onLevel?.(0);}
    };
  }catch(e){
    await close();
    if(e?.name==='NotAllowedError'||e?.name==='PermissionDeniedError'){
      throw Error('麦克风权限未开启。若在 Android DSH Go 内置网页中，内置网页暂不支持直接开麦：可改用「无麦文字练习」（打字或键盘语音输入 + 听外教语音），或在手机 Chrome 打开本机网页地址进行全双工语音通话。');
    }
    if(e?.name==='NotFoundError'||e?.name==='DevicesNotFoundError'){
      throw Error('未检测到可用麦克风。请检查输入设备，或使用「无麦文字练习」。');
    }
    throw e;
  }
}
