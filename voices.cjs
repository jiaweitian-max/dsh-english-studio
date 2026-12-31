'use strict';
const {VOICE_LIST_URL,isVoiceId,voicesFor,voiceFamily}=require('./voices-data.cjs');

const CACHE_MS=12*60*60*1000,RETRY_MS=60*1000,MAX_BYTES=1024*1024;
function text(raw){return raw.replace(/<[^>]*>/g,' ').replace(/&(#x[\da-f]+|#\d+|amp|nbsp|lt|gt|quot|apos);/gi,(_,entity)=>{
  if(entity.startsWith('#')){const n=entity[1].toLowerCase()==='x'?parseInt(entity.slice(2),16):parseInt(entity.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):'';}
  return {amp:'&',nbsp:' ',lt:'<',gt:'>',quot:'"',apos:"'"}[entity.toLowerCase()];
}).replace(/\s+/g,' ').trim();}
function parseVoiceCatalog(html){
  // Ignore the site's serialized copy and the separate LiveTranslate tables.
  const clean=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const heading=/<h2\b[^>]*>\s*Omni\s*音色\s*<\/h2>/i.exec(clean);
  if(!heading)throw Error('Missing Omni section');
  const section=clean.slice(heading.index+heading[0].length).split(/<h2\b/i,1)[0];
  const table=/<table\b[^>]*>([\s\S]*?)<\/table>/i.exec(section)?.[1];
  if(!table)throw Error('Missing Omni table');
  const rows=new Map();
  for(const [,row] of table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
    const cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(hit=>hit[1]);
    if(cells.length<3)continue;
    const id=text(/<code\b[^>]*>([\s\S]*?)<\/code>/i.exec(cells[0])?.[1]||'');
    if(!isVoiceId(id))continue;
    const name=text(cells[0].replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi,'')).slice(0,80)||id;
    const families=[...new Set([...text(cells[2]).matchAll(/\bQwen(3(?:\.5|\.8)?)-Omni\b/gi)].map(hit=>hit[1]))];
    if(families.length)rows.set(id,{id,name,families});
    if(rows.size>500)throw Error('Too many voice entries');
  }
  if(!rows.get('Tina')?.families.includes('3.5')||!rows.get('Tina')?.families.includes('3.8')||!rows.get('Cherry')?.families.includes('3')||rows.size<12)throw Error('Incomplete voice catalog');
  return [...rows.values()];
}
async function readPage(fetchPage){
  const response=await fetchPage(VOICE_LIST_URL,{signal:AbortSignal.timeout(5000),redirect:'error',credentials:'omit'});
  if(!response.ok||!response.body)throw Error('Voice catalog unavailable');
  const reader=response.body.getReader();const decoder=new TextDecoder();let bytes=0,html='';
  try{
    while(true){const {value,done}=await reader.read();if(done)break;
      bytes+=value.byteLength;if(bytes>MAX_BYTES){await reader.cancel();throw Error('Voice catalog too large');}
      html+=decoder.decode(value,{stream:true});
    }
    return parseVoiceCatalog(html+decoder.decode());
  }finally{reader.releaseLock();}
}
function makeVoiceCatalog({fetchPage=(...args)=>fetch(...args),now=Date.now}={}){
  let saved,inflight,lastAttempt=-Infinity;
  return async function getVoices({model,region}={}){
    if(!voiceFamily(model,region))return {...voicesFor(model,region),source:'unknown',url:VOICE_LIST_URL};
    if(!inflight&&(!saved||now()-saved.at>=CACHE_MS)&&now()-lastAttempt>=RETRY_MS){
      lastAttempt=now();
      inflight=readPage(fetchPage).then(rows=>{saved={rows,at:now()};}).catch(()=>{}).finally(()=>{inflight=null;});
    }
    await inflight;
    return {...voicesFor(model,region,saved?.rows),source:saved?(now()-saved.at<CACHE_MS?'official':'cached'):'builtin',url:VOICE_LIST_URL};
  };
}
module.exports={makeVoiceCatalog,parseVoiceCatalog};
