'use strict';

const VOICE_LIST_URL='https://help.aliyun.com/zh/model-studio/omni-voice-list';
const isVoiceId=value=>typeof value==='string'&&value.length<=64&&/^[\p{L}\p{N}_-]+(?: [\p{L}\p{N}_-]+)*$/u.test(value);
const groups={
  shared:'Tina:甜甜|Cindy:林欣宜|Liora Mira:清欢|Raymond:林川野|Mia:舒然|Theo Calm:予安|Serena:苏瑶|Maia:四月|Evan:江晨|Qiao:小乔妹|Momo:茉兔|Wil:伟伦|Angel:台普-安琪|Li Cassian:东厂-李公公|Joyner:阿逗|Gold:金爷|Aiden:艾登|Mione:敏儿|Joseph Chen:阿樸伯|Sohee:素熙|Eliška:艾莉卡|Alek:阿列克|Arda:阿尔达|Dolce:多尔切|Lenn:莱恩|Ono Anna:小野杏|Sonrisa:索尼莎|Bodega:博德加|Andre:安德雷|Radio Gol:拉迪奥·戈尔|Rizky:阿力|Roya:萝雅|Hana:阿幸|Jakub:雅克|Griet:海娜|Marina:玛丽娜|Siiri:西芮|Ingrid:林恩|Sigga:海娜|Bea:雅娜|Chloe:思怡|Emilien:埃米尔安',
  all:'Katerina:卡捷琳娜|Ryan:甜茶|Jennifer:詹妮弗|Sunny:四川-晴儿|Dylan:北京-晓东|Eric:四川-程川|Peter:天津-李彼得|Marcus:陕西-秦川|Li:南京-老李|Rocky:粤语-阿强|Kiki:粤语-阿清',
  newest:'Zane:泽恩|Cici:绵绵|longanlingxin:龙安灵心',
  mid:'Sunnybobi:知芝|Harvey:厚',
  older:'Ethan:晨煦',
  legacy:'Cherry:芊悦|Nofish:不吃鱼|Elias:墨讲师|Jada:上海-阿珍|Roy:闽南-阿杰',
};
const families={shared:['3.5','3.8'],all:['3','3.5','3.8'],newest:['3.8'],mid:['3.5'],older:['3','3.5'],legacy:['3']};
const BUILTIN=Object.entries(groups).flatMap(([group,rows])=>rows.split('|').map(row=>{const [id,name]=row.split(':');return{id,name,families:families[group]};}));

function voiceFamily(model,region){
  if(region!=='cn'&&region!=='sg')return null;
  const match=/^qwen(3(?:\.5|\.8)?)-omni-(?:plus|flash)-realtime(?:-[\d-]+)?$/i.exec(model);
  if(!match||match[1]==='3.8'&&region!=='cn')return null;
  return match[1];
}
function voicesFor(model,region,rows=BUILTIN){
  const family=voiceFamily(model,region),preferred=family==='3'?'Cherry':'Tina';
  const voices=rows.filter(row=>row.families.includes(family)).map(({id,name})=>({id,name}));
  const index=voices.findIndex(row=>row.id===preferred);
  if(index>0)voices.unshift(voices.splice(index,1)[0]);
  return {voices,defaultVoice:voices[0]?.id??null};
}
function selectedVoice(form,saved,catalog){
  const listed=catalog.voices.some(v=>v.id===form.voice);
  const unchanged=form.model.trim().toLowerCase()===saved.model.trim().toLowerCase()&&form.region===saved.region;
  if((listed||unchanged&&form.voice===saved.voice)&&isVoiceId(form.voice))return form.voice;
  return catalog.defaultVoice||'';
}
module.exports={VOICE_LIST_URL,BUILTIN,isVoiceId,voiceFamily,voicesFor,selectedVoice};
