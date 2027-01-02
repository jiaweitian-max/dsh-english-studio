import {connect} from './transport.js';
import {openAudio} from './audio.js';

export const showFloatingCall=(insideStudio,state)=>!insideStudio&&(state.phase!=='idle'||Boolean(state.callError)||state.saveFailed);

// Owned by the client plugin, not by either view. Leaving a main panel only
// unsubscribes its view; it must never close the gateway or microphone.
export function createCall(ctx, {t, defaults, empty, dial=connect, capture=openAudio, now=()=>performance.now(), page=globalThis.window}={}) {
  let state={link:'pending',settings:defaults,memory:empty,phase:'idle',inputMode:'voice',messages:[],responding:false,elapsed:0,level:0,muted:false,notice:null,saveFailed:false,callError:null,callVersion:0,cost:0};
  let channel, device, speech, connection, generation=0, serial=0, disposed=false;
  let timer, guard, noticeTimer, since=null, total=0, lastLevel=-Infinity, mutedBeforePause=false;
  const subscribers=new Set();
  const getSnapshot=()=>state;
  const subscribe=fn=>{subscribers.add(fn);return()=>subscribers.delete(fn);};
  function patch(delta){
    if(disposed||!Object.keys(delta).some(key=>!Object.is(state[key],delta[key])))return;
    state={...state,...delta};for(const fn of subscribers)fn();
  }
  const describe=error=>String(error?.message||error||'').slice(0,900);
  const unavailable=()=>Error(t('本机服务不可用，请重连。'));
  function notify(text,err=false){
    clearTimeout(noticeTimer);patch({notice:text?{text,err}:null});
    if(text&&!err)noticeTimer=setTimeout(()=>patch({notice:null}),4500);
  }
  function reportCallError(error){const text=describe(error)||t('语音连接已关闭。');patch({callError:text});notify(text,true);}
  function req(action,payload={}){return channel?channel.request(action,payload):Promise.reject(unavailable());}
  async function refresh(source=channel){
    if(!source)return;
    const saved=await source.request('init');
    if(source===channel)patch({memory:saved.memory,settings:saved.settings});
  }
  function tick(){patch({elapsed:Math.floor((total+(since===null?0:Math.max(0,now()-since)))/1000)});}
  function stopClock(){if(since!==null){total+=Math.max(0,now()-since);since=null;}clearInterval(timer);timer=undefined;tick();}
  function startClock(){if(since!==null)return;since=now();timer=setInterval(tick,250);tick();}
  function release(){
    clearTimeout(guard);const previous=device;device=null;
    if(previous){try{previous.stopPlayback();}catch{}try{Promise.resolve(previous.close()).catch(()=>{});}catch{}}
  }
  function stopSpeech(){if(speech){speech=null;globalThis.speechSynthesis?.cancel();}}
  function finishLocal(){++serial;release();stopClock();stopSpeech();patch({phase:'idle',inputMode:'voice',responding:false,level:0,muted:false});}
  function event(ev){
    switch(ev?.type){
      case 'ready':
        if(state.phase==='connecting'){clearTimeout(guard);startClock();patch({phase:'live',saveFailed:false});}
        break;
      case 'speech': if(state.phase==='live'){device?.stopPlayback();patch({responding:false});}break;
      case 'audio': if(state.phase==='live'&&ev.data){device?.play(ev.data);if(state.phase==='live')patch({responding:true});}break;
      case 'message': {
        if(!['connecting','live','paused','stopping'].includes(state.phase)||!ev.id||!['user','assistant'].includes(ev.role))break;
        const old=state.messages,i=old.findIndex(m=>m.id===ev.id);
        const next={...old[i],id:ev.id,role:ev.role,text:String(ev.text||''),final:!!ev.final};
        patch({messages:i<0?[...old,next].slice(-300):old.map((m,n)=>i===n?next:m)});break;
      }
      case 'web-search':
        if(ev.id&&ev.webSearch?.count>0)patch({messages:state.messages.map(m=>m.id===ev.id&&m.role==='assistant'?{...m,webSearch:ev.webSearch}:m)});
        break;
      case 'done': device?.finishPlaybackTurn?.();patch({responding:false});break;
      case 'usage': {
        const sessionCost=Number(ev.sessionCost), one=Number(ev.cost);
        const nextCost=Number.isFinite(sessionCost)&&sessionCost>=0?sessionCost:(state.cost||0)+(Number.isFinite(one)?one:0);
        patch({cost:Math.round(nextCost*100000)/100000});break;
      }
      case 'notice': notify(describe(ev.text));break;
      case 'error': reportCallError(ev.text);device?.stopPlayback();break;
      case 'closed':
        finishLocal();if(!state.callError)reportCallError(ev.text);
        refresh().catch(e=>notify(describe(e),true));break;
    }
  }
  function ensureConnected(){
    if(disposed)return;
    if(channel&&state.link==='ok')return Promise.resolve();
    if(connection)return connection;
    const ticket=++generation;patch({link:'pending'});
    const current=()=>!disposed&&ticket===generation;
    connection=Promise.resolve().then(async()=>{
      let candidate;
      try{
        if(!current())return;
        candidate=await dial(ctx,ev=>{if(current())event(ev);},error=>{
          if(!current())return;
          ++generation;channel=null;connection=null;
          const incoming=state.phase!=='idle',pendingSave=state.saveFailed;
          finishLocal();patch({link:'down',saveFailed:false});
          if(incoming||pendingSave)reportCallError(pendingSave?t('连接已中断，最后一段字幕可能未保存。请返回工作台查看练习历史。'):error||unavailable());else notify(describe(error||unavailable()),true);
        });
        if(!current()){candidate.close();return;}
        channel=candidate;
        await refresh(candidate);
        if(current()){patch({link:'ok'});if(!state.callError)notify(null);}
      }catch(error){
        if(!current())return;
        ++generation;channel=null;connection=null;candidate?.close();patch({link:'down'});notify(describe(error),true);
      }finally{if(current())connection=null;}
    });
    return connection;
  }
  async function start({topic,context='',playbackOnly=false}={}){
    if(disposed||state.phase!=='idle'||state.link!=='ok'||!state.settings.hasKey)return;
    const ticket=++serial;
    const current=()=>!disposed&&ticket===serial;
    total=0;lastLevel=-Infinity;mutedBeforePause=false;stopSpeech();notify(null);
    patch({phase:playbackOnly?'connecting':'permission',inputMode:playbackOnly?'text':'voice',messages:[],responding:false,elapsed:0,muted:false,level:0,callError:null,callVersion:state.callVersion+1,cost:0});
    const fault=error=>{
      if(!current())return;
      finishLocal();reportCallError(error||t('未能启动麦克风。请检查浏览器权限和输入设备。'));req('stop').catch(()=>{});
    };
    try{
      const candidate=await capture({onChunk:data=>{
        if(!current()||state.phase!=='live'||state.muted||speech)return;
        try{channel?.send('audio',{data});}catch(error){fault(error);}
      },onLevel:level=>{
        const at=now();if(current()&&state.phase==='live'&&!state.muted&&at-lastLevel>=100){lastLevel=at;patch({level:Math.min(1,Math.max(0,Number(level)||0))});}
      },onError:fault,onPlaybackNotice:reason=>{
        if(!current()||state.phase!=='live')return;
        const text={backlog:'这条回复的音频过长，超出缓冲的部分请看字幕。通话可继续。',device:'暂时无法播放这条回复，请看字幕。通话可继续。',chunk:'有一小段音频未能播放，请看字幕。通话可继续。'}[reason];
        if(text)notify(t(text));
      },playbackOnly:Boolean(playbackOnly)});
      if(!current()){await candidate.close();return;}
      device=candidate;patch({phase:'connecting'});
      guard=setTimeout(()=>fault(Error(t('语音连接超时，请检查地域、模型和网络后重试。'))),35000);
      await req('start',{topic,context});
    }catch(error){fault(error);}
  }
  async function end(){
    if(disposed||state.phase==='idle'||state.phase==='stopping')return;
    const ticket=++serial;release();stopClock();stopSpeech();patch({phase:'stopping',level:0});
    let saved=false;
    try{await req('stop');saved=true;if(ticket===serial){patch({saveFailed:false,callError:null});notify(t('练习已结束。'));await refresh();}}
    catch(error){if(ticket===serial){patch({saveFailed:!saved&&!!channel});reportCallError(error);}}
    finally{if(ticket===serial)finishLocal();}
  }
  async function retrySave(){
    if(!state.saveFailed||state.phase!=='idle'||!channel)return;
    patch({phase:'stopping'});
    try{await req('stop');patch({saveFailed:false,callError:null});notify(t('练习已结束。'));await refresh();}
    catch(error){reportCallError(error);}
    finally{if(state.phase==='stopping')finishLocal();}
  }
  function mute(){
    if(state.phase!=='live'||!device||state.inputMode==='text')return;
    const muted=!state.muted;
    try{device.mute(muted);patch({muted,level:0});}catch(error){reportCallError(error);}
  }
  function interrupt(){device?.stopPlayback();patch({responding:false});req('interrupt').catch(error=>notify(describe(error),true));}
  function pause(){
    if(state.phase!=='live'||!device)return;
    mutedBeforePause=state.muted;stopClock();patch({phase:'paused',muted:true,level:0,responding:false});
    device.stopPlayback();try{device.mute(true);}catch(error){reportCallError(error);}
    stopSpeech();req('interrupt').catch(()=>{});
  }
  function resume(){
    if(state.phase!=='paused')return;
    if(!channel||!device){reportCallError(unavailable());return;}
    try{device.mute(mutedBeforePause);}catch(error){reportCallError(error);return;}
    startClock();patch({phase:'live',muted:mutedBeforePause});
  }
  async function sendText(text){if(state.phase!=='live')return;device?.stopPlayback();patch({responding:false});await req('text',{text});}
  function speak(text){
    const synth=globalThis.speechSynthesis;
    if(!synth||typeof synth.speak!=='function'||!globalThis.SpeechSynthesisUtterance){notify(t('系统朗读不可用。'),true);return;}
    stopSpeech();try{
      const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';speech=utterance;
      utterance.onend=()=>{if(speech===utterance)speech=null;};
      utterance.onerror=()=>{if(speech===utterance){speech=null;notify(t('系统无法朗读此条目，请检查设备语音设置。'),true);}};
      synth.speak(utterance);
    }catch{speech=null;notify(t('系统朗读不可用。'),true);}
  }
  function dismissNotice(){notify(null);if(state.phase==='idle'&&!state.saveFailed)patch({callError:null});}
  // Unlike navigation inside DSH, leaving the browser document always stops
  // capture. A cached document can later reconnect, but must not restart a call.
  const handlePageHide=()=>{
    ++generation;const previous=channel;channel=null;connection=null;
    finishLocal();patch({link:'down',callError:null,saveFailed:false});previous?.close();
  };
  const handlePageShow=event=>{if(event.persisted&&state.link==='down')ensureConnected();};
  page?.addEventListener('pagehide',handlePageHide);
  page?.addEventListener('pageshow',handlePageShow);
  function dispose(){
    if(disposed)return;
    disposed=true;++serial;++generation;
    page?.removeEventListener('pagehide',handlePageHide);
    page?.removeEventListener('pageshow',handlePageShow);
    release();stopClock();stopSpeech();clearTimeout(noticeTimer);
    const previous=channel;channel=null;connection=null;previous?.close();subscribers.clear();
  }
  return {getSnapshot,subscribe,ensureConnected,req,refresh,patch,notify,dismissNotice,start,end,retrySave,mute,interrupt,pause,resume,sendText,speak,stopSpeech,dispose};
}
