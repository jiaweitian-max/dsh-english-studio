'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {makeVoiceCatalog,parseVoiceCatalog}=require('../voices.cjs');
const {VOICE_LIST_URL,BUILTIN,isVoiceId,voicesFor,selectedVoice}=require('../voices-data.cjs');
const old='qwen3-omni-flash-realtime-2025-09-15',mid='qwen3.5-omni-flash-realtime',newer='qwen3.8-omni-flash-realtime';
const fixture='<script><h2>Omni 音色</h2><table></table></script><h2 id="omni">Omni 音色</h2><table>'+BUILTIN.map(row=>`<tr><td><p>${row.name}</p><code>${row.id.replace('š','&#x161;')}</code></td><td>description</td><td>${row.families.map(f=>`Qwen${f}-Omni 系列`).join('<br>')}</td></tr>`).join('')+'</table><h2>LiveTranslate 音色</h2><table><tr><td><code>Wrong</code></td><td></td><td>Qwen3.8-Omni</td></tr></table>';

test('parse actual Omni section, preserve provider IDs and ignore unrelated tables',()=>{
  const rows=parseVoiceCatalog(fixture);
  assert.deepEqual(voicesFor(mid,'cn',rows).voices.find(v=>v.id==='Liora Mira'),{id:'Liora Mira',name:'清欢'});
  assert.ok(voicesFor(mid,'cn',rows).voices.some(v=>v.id==='Eliška'));
  assert.ok(!rows.some(v=>v.id==='Wrong'));assert.equal(voicesFor(old,'cn',rows).defaultVoice,'Cherry');
  assert.throws(()=>parseVoiceCatalog(fixture.replaceAll('Cherry','Other')));
});

test('auto-fetch uses only the public URL without credentials, shares a cache, and falls back',async()=>{
  let calls=0,clock=0,bad=false;
  const fetchPage=async(url,opts)=>{calls++;assert.equal(url,VOICE_LIST_URL);assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');assert.equal(opts.headers,undefined);return new Response(bad?'bad':fixture);};
  const get=makeVoiceCatalog({fetchPage,now:()=>clock});
  const [a,b]=await Promise.all([get({model:newer,region:'cn'}),get({model:mid,region:'cn'})]);
  assert.equal(calls,1);assert.equal(a.source,'official');assert.equal(b.source,'official');assert.ok(a.voices.some(v=>v.id==='Zane'));assert.ok(!b.voices.some(v=>v.id==='Zane'));
  assert.equal((await get({model:newer,region:'sg'})).voices.length,0);assert.equal(calls,1);
  bad=true;clock+=13*3600000;assert.equal((await get({model:mid,region:'cn'})).source,'cached');assert.equal(calls,2);
  const offline=makeVoiceCatalog({fetchPage:async()=>{throw Error('offline');}});
  const c=await offline({model:mid,region:'cn'});assert.equal(c.source,'builtin');assert.ok(c.voices.length>40);
});

test('selection keeps a saved unlisted voice for the same model, suggests an appropriate default after model change',()=>{
  const saved={model:newer,region:'cn',voice:'MyVoice'};
  assert.equal(selectedVoice(saved,saved,voicesFor(newer,'cn')),'MyVoice');
  assert.equal(selectedVoice({...saved,model:mid,voice:'Zane'},saved,voicesFor(mid,'cn')),'Tina');
  assert.equal(selectedVoice({...saved,model:old,voice:'Liora Mira'},saved,voicesFor(old,'cn')),'Cherry');
  assert.equal(selectedVoice({...saved,model:mid,voice:'Eliška'},saved,voicesFor(mid,'cn')),'Eliška');
  assert.equal(selectedVoice({...saved,region:'sg'},saved,voicesFor(newer,'sg')),'');
  assert.ok(isVoiceId('Liora Mira')&&isVoiceId('Eliška'));assert.ok(!isVoiceId('Tina\n')&&!isVoiceId('<Tina>'));
  assert.equal(require('../studio.cjs').validateSettings({voice:'Liora Mira'}).voice,'Liora Mira');
});
