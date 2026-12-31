'use strict';
const WS=require('ws');const {randomUUID}=require('node:crypto');
const {supportsWebSearch,readWebSearch}=require('./web-search.cjs');
const {TURN_SILENCE_DEFAULT_MS,isTurnSilenceMs}=require('./turn-timing.cjs');
function endpoint({model,region,workspace}){
  if(!/^qwen[a-z\d._-]*omni[a-z\d._-]*realtime(?:-[\d-]+)?$/i.test(model)||!['cn','sg'].includes(region))throw Error('不支持的千问模型或地域。');
  if(workspace&&!/^[a-z\d][a-z\d-]{0,98}[a-z\d]$/.test(workspace))throw Error('业务空间 ID 无效。');
  if(model.startsWith('qwen3.8')&&(!workspace||region!=='cn'))throw Error('此模型需要北京地域的业务空间 ID。');
  const host=workspace?`${workspace}.${region==='cn'?'cn-beijing':'ap-southeast-1'}.maas.aliyuncs.com`:(region==='cn'?'dashscope.aliyuncs.com':'dashscope-intl.aliyuncs.com');
  return `wss://${host}/api-ws/v1/realtime?model=${encodeURIComponent(model)}`;
}
function createLive({key,model,voice='Tina',region='cn',workspace='',instructions='',webSearch=true,silenceDurationMs=TURN_SILENCE_DEFAULT_MS,emit},Socket=WS){
  const searching=webSearch&&supportsWebSearch(model);
  const turnDetection={type:'server_vad',silence_duration_ms:isTurnSilenceMs(silenceDurationMs)?silenceDurationMs:TURN_SILENCE_DEFAULT_MS};
  if(!key)throw Error('未配置百炼 API Key。');const ws=new Socket(endpoint({model,region,workspace}),{headers:{Authorization:`Bearer ${key}`},handshakeTimeout:12000,followRedirects:false,maxPayload:8*1024*1024,perMessageDeflate:false});
  let ended=false,ready=false,updated=false,response='',currentUser='',latestAssistant='',requestedText=false;
  const lines=new Map(),canceled=new Set(),sentItems=new Set(),responseCaptions=new Map(),timer=setTimeout(()=>fail('千问连接超时，请检查网络、密钥地域和模型权限。'),24000);timer.unref?.();
  const safe=(s,n=500)=>String(s??'').split(String(key)).join('***').replace(/sk-[a-z\d_-]+/gi,'***').slice(0,n);
  const send=(type,values={})=>{if(!ended&&ws.readyState===1)ws.send(JSON.stringify({event_id:'evt_'+randomUUID(),type,...values}));};
  function close(reason){if(ended)return;ended=true;ready=false;clearTimeout(timer);try{if(ws.readyState===1)ws.close(1000);else if(ws.readyState===0)ws.terminate();}catch{}emit({type:'closed',text:reason||''});}
  function fail(msg){if(ended)return;try{emit({type:'error',text:msg});}finally{close();}}
  function message(id,role,text,final=false){if(!id)return;const k=role+':'+id,prev=lines.get(k);if(prev?.final||prev?.text===text&&prev.final===final)return;const m={type:'message',id:k,role,text:String(text??'').slice(0,16000),final};lines.set(k,m);if(lines.size>600)lines.delete(lines.keys().next().value);emit(m);}
  let lastCancelAt=0;
  function interrupt(){if(!response)return;const r=response;if(!canceled.has(r)){canceled.add(r);if(canceled.size>100)canceled.delete(canceled.values().next().value);lastCancelAt=Date.now();send('response.cancel');}}
  ws.on('unexpected-response',(_req,res)=>{res.resume?.();fail(`百炼拒绝连接（HTTP ${res.statusCode}）。请核对密钥、地域、业务空间和模型开通状态。`);try{_req.destroy();}catch{}});
  ws.on('error',err=>fail(`千问语音连接失败：${safe(err.message)}`));ws.on('close',code=>{if(!ended)close(`语音连接已结束（${code}）。`);});
  ws.on('message',raw=>{if(ended)return;let e;try{e=JSON.parse(raw.toString());}catch{return fail('百炼返回了无法解析的事件。');}
    const type=e.type||'',rid=e.response_id||e.response?.id||response,uid=e.item_id||e.item?.id||currentUser,aid=e.item_id||e.item?.id||latestAssistant||rid;
    if(type==='session.created'){if(!updated){updated=true;const audio={input:{format:{type:'pcm',sample_rate:16000}},output:model.startsWith('qwen3.8')?{voice}:{format:{type:'pcm',sample_rate:24000}}};send('session.update',{session:{modalities:['text','audio'],voice,instructions,audio,input_audio_transcription:{model:'qwen3-asr-flash-realtime'},turn_detection:turnDetection,...(searching?{enable_search:true,search_options:{enable_source:true}}:{})}});}return;}
    if(type==='session.updated'){if(!ready){ready=true;clearTimeout(timer);emit({type:'ready'});}return;}
    if(type==='error'){const msg=safe(e.error?.message||e.error?.code||'未知错误');
      const cancelRace=Date.now()-lastCancelAt<8000&&/cancel|active response|response.{0,24}(active|exist|progress|found|finish|status)/i.test(msg)&&/no |not |already|invalid|cannot|unable|active|exist/i.test(msg)&&!/auth|unauthor|forbidden|quota|api.?key|permission/i.test(msg);
      if(cancelRace)return;
      return fail(`百炼：${msg}`);}
    if(type==='input_audio_buffer.speech_started'){emit({type:'speech'});interrupt();currentUser=e.item_id||'';if(currentUser)message(currentUser,'user','');return;}
    if(type==='input_audio_buffer.committed'){currentUser=e.item_id||currentUser;if(currentUser)message(currentUser,'user',lines.get('user:'+currentUser)?.text||'');return;}
    if(type==='conversation.item.created'&&e.item?.role==='user'){currentUser=e.item.id;if(sentItems.has(currentUser))return;const part=e.item.content?.find(v=>v.type==='input_text');message(currentUser,'user',part?.text||lines.get('user:'+currentUser)?.text||'',!!part);return;}
    if(type==='conversation.item.input_audio_transcription.delta'){if(!uid)return;message(uid,'user',('text'in e||'stash'in e)?(e.text||'')+(e.stash||''):(lines.get('user:'+uid)?.text||'')+(e.delta||''));return;}
    if(type==='conversation.item.input_audio_transcription.completed'){message(uid,'user',e.transcript||lines.get('user:'+uid)?.text||'',true);return;}
    if(type==='conversation.item.input_audio_transcription.failed'){emit({type:'notice',text:'本句语音未能转写，可以再说一次。'});return;}
    if(type==='response.created'){response=e.response?.id||'';latestAssistant='';return;}
    if(type==='response.done'){
      const caption=responseCaptions.get(rid);responseCaptions.delete(rid);
      if(searching&&caption&&!canceled.has(rid)&&e.response?.status!=='failed'&&e.response?.status!=='cancelled'){
        const metadata=readWebSearch(e);if(metadata)emit({type:'web-search',id:caption,webSearch:metadata});
      }
      if(response&&rid&&rid!==response)return;response='';latestAssistant='';if(e.response?.status==='failed')return fail('千问未完成本轮回复：'+safe(e.response?.status_details?.error?.message||'请检查服务额度或重试。'));emit({type:'done'});if(requestedText){requestedText=false;send('response.create');}return;
    }
    if(canceled.has(rid))return;
    if(type==='response.output_item.added'){latestAssistant=e.item?.id||'';return;}
    if(type==='response.audio.delta'&&e.delta){emit({type:'audio',data:e.delta});return;}
    const delta=['response.audio_transcript.delta','response.text.delta','response.output_text.delta'].includes(type);
    const final=['response.audio_transcript.done','response.text.done','response.output_text.done'].includes(type);
    if(delta||final){
      const caption='assistant:'+aid,previous=lines.get(caption)?.text||'';
      const text=delta?previous+(e.delta||''):e.transcript||e.text||previous;
      message(aid,'assistant',text,final);
      if(searching&&rid&&aid&&text.trim()){
        responseCaptions.set(rid,caption);
        if(responseCaptions.size>30)responseCaptions.delete(responseCaptions.keys().next().value);
      }
    }
  });
  return {audio(data){if(!ready||ended)return;if(ws.bufferedAmount>1024*1024)return fail('上传音频积压，请检查网络后重新练习。');send('input_audio_buffer.append',{audio:data});},text(value){if(!ready||ended)throw Error('语音模型尚未就绪。');const text=String(value||'').trim().slice(0,2000);if(!text)return;const id='item_'+randomUUID().replaceAll('-','').slice(0,22);if(response){interrupt();requestedText=true;}sentItems.add(id);if(sentItems.size>300)sentItems.delete(sentItems.values().next().value);send('conversation.item.create',{item:{id,type:'message',role:'user',content:[{type:'input_text',text}]}});message(id,'user',text,true);if(!response)send('response.create');},interrupt,close:()=>close()};
}
module.exports={createLive,endpoint};
