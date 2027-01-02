import css from './studio.css';
import {createCall,showFloatingCall} from './call.js';
import {makeFloating} from './floating.jsx';
import {WORD_PATTERN,tokenizeSentence,expansionOptions,expandRange,findRangeForPhrase} from './phrase.js';
import timing from '../turn-timing.cjs';
import voiceData from '../voices-data.cjs';

const SAMPLE = 'Let’s figure out how to address the issue.';
const {TURN_SILENCE_MIN_MS,TURN_SILENCE_MAX_MS,TURN_SILENCE_STEP_MS,TURN_SILENCE_DEFAULT_MS}=timing;
const {VOICE_LIST_URL,voicesFor,selectedVoice}=voiceData;
const DEFAULTS = {provider:'dashscope',hyVad:'server_duplex_vad',hySpeculation:false,hySearch:false,hasKey:false, model:'qwen3.5-omni-flash-realtime', region:'cn', voice:'Tina', workspace:'', webSearch:true, webSearchSupported:true, silenceDurationMs:TURN_SILENCE_DEFAULT_MS, explainProvider:'', explainModel:'', explainReasoningEffort:''};
const explainModeFor = s => s?.explainProvider && s?.explainModel ? 'manual' : 'default';
const modelSupportsSearch = model => /^qwen(?:3\.5-omni-(?:flash|plus)|3\.8-omni-flash)-realtime(?:-[\d-]+)?$/i.test(model.trim());
const sourceHref = value => {try{const url=new URL(value);return (url.protocol==='https:'||url.protocol==='http:')&&!url.username&&!url.password?url.href:null;}catch{return null;}};
const EMPTY = {profile:{level:'', goal:'', notes:'', share:false}, words:[], sessions:[]};
const clock = n => `${Math.floor(Math.max(0,n)/60)}:${String(Math.floor(Math.max(0,n)%60)).padStart(2,'0')}`;
const describe = e => String(e?.message || e || '').slice(0,900);
const copy = {
  '正在更新官方音色…':'Updating the official voice list…', '已同步百炼官方音色':'Official Model Studio voices synced', '暂未更新，显示最近获取的列表':'Showing the last fetched list', '暂未更新，显示内置音色':'Showing the built-in voice list', '该模型和地域组合暂无音色目录。':'No voice catalog for this model and region.', '请先选择支持的模型和地域。':'Choose a supported model and region first.', '{voice}（当前设置，未列在目录中）':'{voice} (saved, not listed)', '原选音色不在此目录，保存时将使用 {voice}；也可另选。':'The previous voice is not listed here. Saving will use {voice}, or you can choose another.', '官方音色列表':'Official voice list',
  '收起字幕':'Collapse captions', '展开字幕':'Expand captions', '回到英语工作台':'Back to English Studio', '麦克风开启':'Microphone on', '麦克风已静音':'Microphone muted',
  '调整悬浮窗大小':'Resize floating window', '拖动调整大小':'Drag to resize', '拖动左上角或按方向键调整宽高，按回车恢复默认尺寸。':'Drag the upper-left corner or use the arrow keys to resize. Press Enter to reset.', '通话控制':'Call controls',
  '这条回复的音频过长，超出缓冲的部分请看字幕。通话可继续。':'This reply exceeded the audio buffer. The rest is in the captions; the call can continue.', '暂时无法播放这条回复，请看字幕。通话可继续。':'This reply could not be played. Read the captions; the call can continue.', '有一小段音频未能播放，请看字幕。通话可继续。':'An audio fragment could not be played. Read the captions; the call can continue.',
  '切换 DSH 页面不会结束通话；可在悬浮窗静音、暂停或结束。':'Switching DSH pages keeps the call active. Use the floating window to mute, pause, or end it.', '连接已中断，最后一段字幕可能未保存。请返回工作台查看练习历史。':'Connection lost. The latest captions may not have been saved. Check practice history in English Studio.',
  '北京':'Beijing','新加坡':'Singapore','开始后，麦克风音频会发送至百炼（{region}）。本次附带 {count} 条聊天摘录，仅使用一次；字幕保存在本机。':'Starting sends microphone audio to Model Studio ({region}). This session includes {count} one-time chat excerpts. Captions are stored on the host.',
  '已开启学习记忆共享。':'Learning memory sharing enabled.','已关闭学习记忆共享。':'Learning memory sharing disabled.', '更改立即保存；进行中的语音练习不变，下次练习生效。':'Changes are saved immediately. A call in progress is unchanged; the new setting applies to the next practice.', '可在普通 DSH 聊天中问：「根据我的生词本，出三道复习题。」':'Try asking DSH in an ordinary chat: “Give me three review questions based on my saved words.”',
  '重试保存字幕':'Retry saving captions',
  '断句等待':'End-of-turn wait', '{seconds} 秒':'{seconds} seconds', '接话更快':'Faster reply', '多留一点停顿':'More time to pause', '停顿达到这个时长，模型才会判断你说完。调长可减少找词时被打断；保存后从下一次练习生效。':'How long the model waits during a pause before replying. Increase it for more time to find your words. Saved changes apply to the next practice.',
  '联网搜索':'Web search', '按需查找最新信息；普通口语练习不必搜索。实际调用可能产生额外费用。保存后，下次练习生效。':'Search for up-to-date information when needed, not for routine practice. Searches may incur extra charges. Saved changes apply to the next practice.', '当前模型不支持百炼联网搜索。':'The selected model does not support Model Studio web search.', '联网搜索已开启 · 按需搜索':'Web search on · as needed', '已搜索':'Searched the web', '搜索来源':'Search sources',
  '英语工作台':'English Studio', '口语练习':'Practice', '生词本':'Wordbook', '练习历史':'History', '设置':'Settings',
  '准备就绪':'Standby', '连接中':'Connecting', '在本机准备麦克风':'Preparing your microphone', '正在连接千问':'Connecting to Qwen', '正在结束':'Finishing', '实时对话中':'Live conversation', '本机连接中断':'Local connection lost', '正在读取工作台':'Loading studio',
  '重连':'Reconnect', '实时语音练习':'Live speaking practice', '用英语聊一会儿':'Start a conversation', '选择话题，与千问自然交谈。遇到陌生表达，直接在字幕上选词。':'Choose a topic and speak naturally with Qwen. Select an unfamiliar expression in the captions to look it up.',
  '请允许浏览器使用麦克风。若授权框未出现，请检查浏览器的麦克风权限。':'Allow microphone access in your browser. If no prompt appears, check the site’s microphone permission.', '正在建立语音连接，准备好后就可以开口。':'Opening the voice connection. Speak when it is ready.', '麦克风已静音，可继续使用文字。':'Microphone muted. You can still type.', '直接开口即可；你说话时会打断当前回复。':'Speak whenever you are ready. Speaking interrupts the current reply.', '正在保存本次字幕并释放麦克风。':'Saving captions and releasing the microphone.',
  '开始语音练习':'Start voice practice', '配置语音连接':'Set up voice', '结束并保存':'Finish & save', '取消连接':'Cancel', '开启麦克风':'Unmute', '静音':'Mute', '打断回复':'Interrupt', '需要百炼 API Key；下方划词示例不需要密钥。':'Voice needs a DashScope API key. Try the sample below without one.', '麦克风只在开始练习后启用。':'The microphone is only enabled when you start.', '返回通话':'Return to call',
  '互动示例':'Interactive sample', '点击单词，拖选短语':'Click a word or select a phrase', '试试这三个表达':'Try these expressions', '展开参考译文':'Show Chinese translation', '收起参考译文':'Hide translation', '实时字幕':'Live captions', '本次字幕':'Session captions', '正在等待第一句…':'Waiting for the first sentence…', '你':'You', '对话伙伴':'Partner', '转写中':'Transcribing', '也可以输入英文…':'Or type in English…', '发送':'Send',
  '本次话题':'Practice topic', '自由对话':'Free conversation', '咖啡店点单':'Ordering coffee', '工作沟通':'At work', '旅行问路':'Asking directions', '写下想练习的话题':'What would you like to practise?', '添加聊天摘录':'Add a chat excerpt', '从 DSH 聊天中搜索，只有你选中的摘录会作为本次话题素材。':'Search your DSH chats. Only excerpts you select here are attached to this topic.', '搜索聊天关键词':'Search chat keywords', '搜索':'Search', '没有找到匹配的摘录。':'No matching excerpts.', '已选择摘录':'Selected excerpts', '移除':'Remove', '本机档案':'Local notebook', '最近生词':'Recent words', '尚无生词。点击示例中的单词，即可查看释义并收藏。':'No saved words yet. Click a word in the sample to look it up and save it.', '全部生词':'All words',
  '查词':'Word lookup', '本地释义':'Offline', '在线词典':'Online dictionary', 'AI 语境释义':'AI in context', '查询中…':'Looking up…', '本地暂未收录。可以查询在线词典，或使用 AI 语境释义结合原句解释。':'Not in the local dictionary. Try the online dictionary or use AI in context for an explanation.', '词元':'Lemma', '例句':'Example', '原句':'Original sentence', '收藏':'Save word', '已收藏':'Saved', '朗读':'Read aloud', '系统朗读不可用。':'System speech is unavailable.', '系统无法朗读此条目，请检查设备语音设置。':'Speech failed. Check the device’s voice settings.', '关闭':'Close', '重试':'Retry', '在线查询只发送所选词语；AI 释义会将词语和原句发送给设置中选定的文本模型（默认跟随 DSH）。':'Online lookup sends only the selected term. AI lookup sends the term and sentence to the text model chosen in Settings (DSH default unless overridden).',
  '收藏的单词和短语':'Saved words and phrases', '筛选生词':'Filter words', '未找到匹配的生词。':'No matching words.', '还没有收藏的表达':'No saved expressions yet', '前往练习，点选一个英文单词或划选短语，再点击「收藏」。':'Go to Practice, click a word or select a phrase, and choose Save word.', '去试试划词':'Explore the sample', '删除':'Delete', '确认删除':'Confirm delete', '取消':'Cancel',
  '回顾本机保存的对话':'Review locally saved conversations', '还没有练习记录':'No practice sessions yet', '完成一次有字幕的语音练习后，可以在这里逐句回看和查词。':'Sessions with captions appear here. Review the conversation and look up words at your own pace.', '去练习':'Go to practice', '没有字幕':'No captions', '条字幕':'captions', '返回历史':'Back to history',
  '语音连接':'Voice connection', '在本机保存密钥，密钥不会回显。':'Keys are saved on the host and never displayed here.', '已配置密钥':'Key configured', '未配置密钥':'Key not configured', '在阿里云百炼控制台，为所选地域创建 API Key，再填入下方。':'Create an API key for your selected region in Alibaba Cloud Model Studio and enter it below.', '百炼 API Key':'DashScope API key', '留空保留现有密钥':'Leave blank to keep your key', '输入 API Key':'Enter API key', '地域':'Region', '中国内地（北京）':'China (Beijing)', '国际（新加坡）':'International (Singapore)', '模型':'Model', '音色':'Voice', '业务空间 ID（可选）':'Workspace ID (optional)', '使用默认业务空间':'Use the default workspace', '保存连接设置':'Save connection', '清除保存的密钥':'Clear saved key', '结束当前练习后可修改连接。':'End the current practice before editing the connection.', '连接设置已保存。':'Connection settings saved.', '已清除插件保存的密钥；环境密钥仍可生效。':'Saved key cleared. An environment key may still apply.',
  'AI 释义模型':'AI lookup model', '只影响划词 AI 释义，不会更改语音连接或 DSH 默认模型。练习中也可保存。':'Affects only AI word lookups. It does not change the voice connection or your DSH default model. You can save it during practice.', '模型来源':'Model source', '跟随 DSH 默认模型':'Follow DSH default model', '手动指定':'Choose manually', '当前 DSH 默认模型：{model}':'Current DSH default: {model}', 'DSH 当前未配置默认模型；请选择手动指定。':'DSH has no default model configured. Choose a model manually.', '正在读取 DSH 默认模型…':'Reading the DSH default model…', '无法读取 DSH 模型目录：{error}':'Could not read the DSH model catalog: {error}', 'Provider':'Provider', '请选择 Provider':'Choose a provider', '请选择模型':'Choose a model', '请选择 AI 释义的 Provider 和模型。':'Choose a provider and model for AI lookup.', '暂无可选 Provider':'No providers available', '暂无可选模型':'No models available', '请先选择 Provider':'Choose a provider first', '正在读取模型目录…':'Reading the model catalog…', '{value}（当前设置，未列在目录中）':'{value} (saved, not listed)', '推理强度':'Reasoning effort', '使用模型默认值':'Use the model default', '使用模型默认值（{effort}）':'Use the model default ({effort})', '正在读取推理强度…':'Reading reasoning efforts…', '此模型未提供可选的推理强度，将使用模型默认值。':'This model exposes no selectable reasoning efforts; the model default will be used.', '无法读取此模型的推理强度选项，将使用模型默认值。':'Could not read this model’s reasoning efforts; the model default will be used.', '保存 AI 释义设置':'Save AI lookup settings', 'AI 释义设置已保存。':'AI lookup settings saved.',
  '学习档案':'Learning profile', '水平':'Level', '例如：B1 / 中级':'e.g. B1 / intermediate', '学习目标':'Learning goal', '例如：用英语主持每周例会':'e.g. Lead a weekly meeting in English', '练习偏好':'Preferences', '例如：请在我说完后纠正时态':'e.g. Correct my tenses after I finish speaking', '共享学习记忆':'Share learning memory', '开启后，普通 DSH 聊天与口语教练可使用学习档案、近期练习和生词来衔接学习。':'When enabled, DSH chats and the speaking coach can use your profile, recent practice and saved words for continuity.', '保存学习档案':'Save profile', '学习档案已保存。':'Profile saved.', '正在保存…':'Saving…', '已保存到生词本。':'Saved to Wordbook.', '已删除。':'Deleted.', '练习已结束。':'Practice ended.', '语音连接已关闭。':'Voice connection closed.', '本机服务不可用，请重连。':'Local service unavailable. Please reconnect.', '未能启动麦克风。请检查浏览器权限和输入设备。':'Could not start the microphone. Check site permissions and your input device.', '话题素材已达上限，请先移除一条。':'Excerpt limit reached. Remove one before adding another.', '语音连接超时，请检查地域、模型和网络后重试。':'Voice connection timed out. Check the region, model and network.', '搜索中…':'Searching…', '状态':'Status', '搜索结果':'Search results', '等待输入':'Ready for input', '打开练习':'Open practice', '系统朗读':'System speech', '准备连接':'Getting ready', '查看释义':'Look up', '工作台导航':'Studio navigation', '确认清除密钥':'Confirm clear', '麦克风输入音量':'Microphone input level', '正在接收回复':'Receiving a reply', '语音需要麦克风权限。':'Voice practice needs microphone permission.', '开始前可更改':'Editable before practice', '文字已发送。':'Message sent.',
  '已暂停':'Paused', '暂停':'Pause', '继续练习':'Resume practice', '已暂停：麦克风、播放与计时已停止，话题上下文保留中。点「继续练习」接着刚才的话题聊。':'Paused: microphone, playback and timer are stopped while conversation context is kept. Choose Resume to continue where you left off.', '已暂停，点击「继续」恢复对话…':'Paused. Choose Resume to continue…'
  ,'无麦文字练习':'Listen & type', '无麦模式':'Listen & type', '改用无麦文字练习':'Try Listen & type', '无麦模式：外教照常语音回复，请在下方打字或用手机键盘语音输入。':'Listen & type: your partner speaks aloud; reply below by typing or using keyboard dictation.', '输入文字':'Type', '收起键盘':'Hide input', '重置选词':'Reset', '加前词':'Add previous word', '加后词':'Add next word', '点词查释义，底部可一键扩成短语':'Tap a word to look up, then expand into a phrase', '建议佩戴耳机，可减少外放回声。':'Headphones recommended to reduce speaker echo.'
};
Object.assign(copy, {
  '语音服务商':'Provider', '百炼 · 通义千问':'Alibaba Cloud · Qwen', '腾讯云 · 混元':'Tencent Cloud · Hunyuan',
  '腾讯云 TokenHub API Key':'Tencent Cloud TokenHub API Key',
  '在腾讯云 TokenHub 控制台获取 API Key 后填入下方（与百炼密钥分开保存）。':'Enter an API key from the Tencent Cloud TokenHub console below (stored separately from the DashScope key).',
  '语义双工断句（推荐，减少抢话）':'Duplex semantic VAD (recommended, fewer interruptions)', '普通服务端断句':'Standard server VAD',
  '断句方式（混元）':'Turn detection (Hunyuan)', '当前开放音色：f1（通用女声）':'Available voice: f1 (current female voice)',
  '混元 B 端当前仅开放 f1 音色。':'Only the f1 voice is currently open to Hunyuan B-side users.',
  '停顿预推理（默认关闭，省钱）':'Speculative pre-inference (off by default to save cost)',
  '关闭后只在你完整说完才推理。开启后首包更快，但你停顿时提前触发又被撤销的推理同样扣费。':'When off, inference runs only after you finish speaking. Enabling lowers first-byte latency, but cancelled pre-reasoning runs on pauses are also billed.',
  '混元托管联网搜索（默认关闭）':'Managed web search (off by default)', '开启后按 ¥0.026/次额外计费；普通口语练习建议保持关闭。':'Billed ¥0.026 per search call when enabled. Keep off for normal speaking practice.',
  '本次估算：¥':'Est. cost: ¥', '混元暂仅支持语音对话，请直接开口交流':'Hunyuan mode supports live voice turns; please speak',
  '开始后，麦克风音频会发送至腾讯云 TokenHub（混元 Hy Realtime，音色 f1）。本次附带 {count} 条聊天摘录，仅使用一次；字幕保存在本机。':'Microphone audio goes to Tencent Cloud TokenHub (Hy Realtime, voice f1). {count} selected excerpt(s) used once; captions stay local.',
  '需要腾讯云 TokenHub API Key；可在设置中切回百炼千问':'A Tencent Cloud TokenHub API key is required; you can switch back to Qwen in Settings',
  '选择话题，与混元自然交谈。':'Choose a topic and speak naturally with Hunyuan.',
  '混元参数已保存。':'Hunyuan settings saved.', '已切换语音服务商。':'Voice provider switched.',
  '在设置中保存后，混元下次练习生效。':'Saved changes apply to the next Hunyuan session.',
  '混元按 Token 计费，语音与字幕均计入用量。':'Hunyuan is billed per token, including audio and transcripts.'
});
const ids = Object.fromEntries(Object.keys(copy).map((s,i)=>[s,`page_${i}`]));
const D = {
  mark:'M3 12h3l2-6 3 13 3-15 3 12 2-5h2', mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3m-3 0h6', mute:'M3 3l18 18 M9 5a3 3 0 0 1 6 0v6 M9 9v3a3 3 0 0 0 5 2 M5 11v1a7 7 0 0 0 12 5 M19 11v1 M12 19v3m-3 0h6',
  book:'M3 5.5c3-1.5 6-1.5 9 .5 3-2 6-2 9-.5v14c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z M12 6v14', history:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2', tune:'M3 6h7m5 0h6 M3 12h2m5 0h11 M3 18h10m5 0h3 M10 4v4m-5 2v4m8 2v4',
  arrow:'M4 12h15m-6-6 6 6-6 6', back:'M20 12H5m6 6-6-6 6-6', chevron:'m6 9 6 6 6-6', close:'m6 6 12 12M18 6 6 18', audio:'m3 9 4 0 5-4v14l-5-4H3z M15 9a4 4 0 0 1 0 6 M18 6a8 8 0 0 1 0 12', bookmark:'M6 3h12v18l-6-4-6 4z', check:'m4 12 5 5L20 6', quote:'M4 7h6v7l-4 4m8-11h6v7l-4 4', topic:'M3 4h18v13H9l-5 4v-4H3z M7 8h10m-10 4h7', search:'M16 10A6 6 0 1 1 4 10a6 6 0 0 1 12 0z M15 15l6 6', stop:'M6 6h12v12H6z', send:'M3 3l18 9-18 9 3-9z M6 12h15', link:'m9 15 6-6 M6 10l-1 1a4 4 0 0 0 6 6l2-2 M11 9l2-2a4 4 0 0 1 6 6l-1 1', trash:'M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7', key:'M13 10a5 5 0 1 0-4 4l3 3h3v3h5v-4z M6.5 7.5h.2', lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3', library:'M4 4h4v16H4z M11 4v16 M15 5l3-1 4 15-3 1z', headphones:'M3 14v-3a9 9 0 0 1 18 0v3 M3 12h4v8H4a1 1 0 0 1-1-1z M21 12h-4v8h3a1 1 0 0 0 1-1z', plus:'M12 5v14M5 12h14', pause:'M8.5 5.5v13m7-13v13', play:'M8 5.5 19 12 8 18.5z', keyboard:'M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8'
};

export function makeStudio(React,ctx,panelId) {
  const {useState,useRef,useEffect,useLayoutEffect,useSyncExternalStore} = React;
  const loc=ctx.get?.('locale') || ctx.locale;
  if(loc) ctx.effect(()=>loc.register('english-studio-page',Object.fromEntries(['en','zh'].map(lang=>[lang,Object.fromEntries(Object.entries(copy).map(([s,e])=>[ids[s],lang==='en'?e:s]))]))));
  const bind=loc?.bind('english-studio-page');
  const t=(s,params)=>String(bind && ids[s] ? bind(ids[s],params) : s).replace(/\{(\w+)\}/g,(token,k)=>params?.[k]??token);
  const subscribeLocale=fn=>loc.subscribe(fn), localeSnapshot=()=>loc.getLocale();
  const call=createCall(ctx,{t,defaults:DEFAULTS,empty:EMPTY});
  ctx.effect(()=>call.dispose);
  const Floating=makeFloating(React,t);
  const isStudio=info=>info.activePanelId===panelId;
  function Overlay({usePanelInfo}){
    const visible=usePanelInfo(isStudio);
    const state=useSyncExternalStore(call.subscribe,call.getSnapshot);
    useSyncExternalStore(subscribeLocale,localeSnapshot);
    if(!showFloatingCall(visible,state))return null;
    return <Floating key={state.callVersion} phase={state.phase} inputMode={state.inputMode} muted={state.muted} messages={state.messages} elapsed={state.elapsed} responding={state.responding} onMute={call.mute} onPause={call.pause} onResume={call.resume} onEnd={call.end} error={state.callError} notice={!state.notice?.err?state.notice?.text:undefined} onRetry={state.saveFailed&&state.phase==='idle'?call.retrySave:undefined} onDismiss={call.dismissNotice} onReturn={()=>ctx.layout.selectPanel(panelId)}/>;
  }
  const date = at => {const d=new Date(at);return Number.isFinite(+d)?d.toLocaleString(loc?.getLocale()?.active || 'zh',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';};
  function Icon({name,size=17}){return <svg className="es-icon" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={D[name]}/></svg>}
  function Btn({children,icon,variant='',className='',...props}){return <button type="button" className={`es-btn ${variant?'es-'+variant:''} ${className}`} {...props}>{icon&&<Icon name={icon}/>} {children}</button>}
  function Head({over,title,aside}){return <div className="es-sectionhead"><div><div className="es-kicker">{over}</div><h2>{t(title)}</h2></div>{aside}</div>}
  function Blank({icon,title,body,action}){return <div className="es-blank"><span className="es-empty-icon"><Icon name={icon} size={25}/></span><h3>{t(title)}</h3><p>{t(body)}</p>{action}</div>}
  const selectionHandlers=new WeakMap();
  const Sentence=React.memo(function Sentence({text,onPick,example=false}) {
    const ref=useRef(null), last=useRef(null);
    const {parts,partToWord}=tokenizeSentence(text), first=parts.findIndex(w=>WORD_PATTERN.test(w));
    function selected() {
      const root=ref.current,s=root?.ownerDocument.getSelection();if(!s || s.isCollapsed || !s.rangeCount)return false;
      const r=s.getRangeAt(0); if(!root.contains(r.startContainer)||!root.contains(r.endContainer))return false;
      const value=s.toString().trim().replace(/^[^A-Za-z]+|[^A-Za-z]+$/g,'').trim();
      if(!value || value.length>100 || !/^[a-z]+(?:[ ’'-][a-z]+)*$/i.test(value))return false;
      const stamp=`${value}:${r.startOffset}:${r.endOffset}`;if(last.current===stamp)return true;
      last.current=stamp;onPick(value,text,r.cloneRange(),findRangeForPhrase(text,value));return true;
    }
    useLayoutEffect(()=>{const el=ref.current;if(!el)return;selectionHandlers.set(el,{selected,clear:()=>{last.current=null;}});return()=>selectionHandlers.delete(el);},[text,onPick]);
    return <span className={'es-sentence'+(example?' es-example-text':'')} ref={ref} onPointerUp={selected} onKeyUp={e=>{if(e.shiftKey)selected();}}>{parts.map((w,i)=>{if(!WORD_PATTERN.test(w))return <React.Fragment key={i}>{w}</React.Fragment>;const wi=partToWord.get(i),range=wi===undefined?null:{start:wi,end:wi,originStart:wi,originEnd:wi};return <span key={i} className={'es-word'+(example&&['figure','out','address','issue'].includes(w)?' es-ink':'')} role="button" tabIndex={i===first?0:-1} title={`${t('查看释义')} · ${w}`} onClick={e=>{if(!selected())onPick(w,text,e.currentTarget,range);}} onKeyDown={e=>{if(e.shiftKey)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();onPick(w,text,e.currentTarget,range);}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const all=Array.from(ref.current.querySelectorAll('[role=button]'));const n=all.indexOf(e.currentTarget)+(e.key==='ArrowRight'?1:-1);all[n]?.focus();}}}>{w}</span>;})}</span>;
  });

  function Page(){
    const [,rerender]=useState(0);useEffect(()=>loc?.subscribe(()=>rerender(n=>n+1)),[]);
    const root=useRef(null), popEl=useRef(null), anchor=useRef(null);
    const alive=useRef(false), lookupTicket=useRef(0), searchTicket=useRef(0);
    const {link,memory,settings,phase,inputMode,messages,responding,elapsed,level,muted,notice,saveFailed,cost}=useSyncExternalStore(call.subscribe,call.getSnapshot);
    const {req,notify,end,mute,interrupt,pause,resume,speak,retrySave}=call;
    const setSettings=settings=>call.patch({settings});
    const [tab,setTab]=useState('practice'), [typing,setTyping]=useState('');
    const [topic,setTopic]=useState(''), [query,setQuery]=useState(''), [results,setResults]=useState(null), [searching,setSearching]=useState(false), [excerpt,setExcerpt]=useState([]);
    const [pop,setPop]=useState(null), [placement,setPlacement]=useState(null), [translated,setTranslated]=useState(false);
    const [compact,setCompact]=useState(()=>typeof window!=='undefined'&&window.innerWidth<=600);
    const [composerOpen,setComposerOpen]=useState(false);
    const [filter,setFilter]=useState(''), [review,setReview]=useState(''), [confirm,setConfirm]=useState(''), [form,setForm]=useState(settings), [key,setKey]=useState(''), [profile,setProfile]=useState(memory.profile), [busy,setBusy]=useState('');
    const [llmCatalog,setLlmCatalog]=useState(null), [llmCatalogError,setLlmCatalogError]=useState(''), [llmCatalogLoading,setLlmCatalogLoading]=useState(false);
    const [explainMode,setExplainMode]=useState(explainModeFor(settings)), [explainInfo,setExplainInfo]=useState(null);
    const catalogTicket=useRef(0), explainInfoTicket=useRef(0);
    const active=phase!=='idle', live=phase==='live', textOnly=inputMode==='text', ready=link==='ok', busyRef=useRef('');
    const mobileCallMode=compact&&tab==='practice'&&active;
    const [officialVoices,setOfficialVoices]=useState(null);
    const modelForVoices=form.model.trim(), voiceKey=`${form.region}:${modelForVoices}`;
    const voiceCatalog=officialVoices?.key===voiceKey?officialVoices:{...voicesFor(modelForVoices,form.region),source:'builtin'};
    const voiceValue=selectedVoice(form,settings,voiceCatalog);
    const explainProviders=Array.isArray(llmCatalog?.providers)?llmCatalog.providers:[];
    const explainDefault=llmCatalog?.default||{};
    const defaultExplainLabel=explainDefault.provider&&explainDefault.model?`${explainDefault.provider} / ${explainDefault.model}${explainDefault.reasoningEffort?' · '+explainDefault.reasoningEffort:''}`:'';
    const explainProviderEntry=explainProviders.find(p=>p.id===form.explainProvider);
    const explainModels=Array.isArray(explainProviderEntry?.models)?explainProviderEntry.models:[];
    const explainKey=form.explainProvider&&form.explainModel?JSON.stringify([form.explainProvider,form.explainModel]):'';
    const currentExplainInfo=explainInfo?.key===explainKey?explainInfo:null;
    const explainEfforts=Array.isArray(currentExplainInfo?.efforts)?currentExplainInfo.efforts:[];
    function loadLlmCatalog(){
      const ticket=++catalogTicket.current;
      setLlmCatalogLoading(true);setLlmCatalogError('');
      req('llmModels').then(result=>{
        if(ticket!==catalogTicket.current)return;
        setLlmCatalog({providers:Array.isArray(result?.providers)?result.providers:[],default:result?.default||{}});
      },error=>{
        if(ticket!==catalogTicket.current)return;
        setLlmCatalogError(describe(error));
      }).finally(()=>{if(ticket===catalogTicket.current)setLlmCatalogLoading(false);});
    }
    useEffect(()=>{
      if(!ready||tab!=='settings')return;
      let disposed=false;
      const timer=setTimeout(()=>{req('voices',{model:modelForVoices,region:form.region}).then(result=>{
        if(!disposed&&Array.isArray(result?.voices))setOfficialVoices({...result,key:voiceKey});
      },()=>{if(!disposed)setOfficialVoices({...voicesFor(modelForVoices,form.region),key:voiceKey,source:'builtin'});});},180);
      return()=>{disposed=true;clearTimeout(timer);};
    },[ready,tab,voiceKey]);
    useEffect(()=>{
      if(!ready||tab!=='settings')return;
      loadLlmCatalog();
      return()=>{catalogTicket.current++;};
    },[ready,tab]);
    useEffect(()=>{
      if(tab!=='settings'||explainMode!=='manual'||!llmCatalog)return;
      setForm(f=>{
        if(f.explainProvider&&f.explainModel)return f;
        const providers=Array.isArray(llmCatalog.providers)?llmCatalog.providers:[];
        if(!providers.length)return f;
        const def=llmCatalog.default||{};
        let providerId=f.explainProvider;
        if(!providerId||!providers.some(p=>p.id===providerId))providerId=providers.some(p=>p.id===def.provider)?def.provider:providers[0].id;
        const entry=providers.find(p=>p.id===providerId)||providers[0];
        const models=Array.isArray(entry?.models)?entry.models:[];
        let modelId=f.explainModel;
        if(!modelId||!models.some(m=>m.id===modelId))modelId=entry?.id===def.provider&&models.some(m=>m.id===def.model)?def.model:(models[0]?.id||'');
        if(providerId===f.explainProvider&&modelId===f.explainModel)return f;
        return {...f,explainProvider:providerId,explainModel:modelId,explainReasoningEffort:providerId===f.explainProvider?f.explainReasoningEffort:''};
      });
    },[tab,explainMode,llmCatalog]);
    useEffect(()=>{
      if(tab!=='settings'||explainMode!=='manual'||!ready||!explainKey)return;
      const ticket=++explainInfoTicket.current;
      setExplainInfo({key:explainKey,efforts:[],defaultEffort:'',loading:true,error:false});
      req('llmModelInfo',{provider:form.explainProvider,model:form.explainModel}).then(result=>{
        if(ticket!==explainInfoTicket.current)return;
        setExplainInfo({key:explainKey,efforts:Array.isArray(result?.efforts)?result.efforts:[],defaultEffort:result?.defaultEffort||'',loading:false,error:false});
      },()=>{
        if(ticket!==explainInfoTicket.current)return;
        setExplainInfo({key:explainKey,efforts:[],defaultEffort:'',loading:false,error:true});
      });
      return()=>{explainInfoTicket.current++;};
    },[tab,explainMode,ready,explainKey]);
    const [shareDraft,setShareDraft]=useState(null);
    const dismiss=(restore=false)=>{lookupTicket.current++;setPop(null);setPlacement(null);if(restore && anchor.current?.focus)anchor.current.focus({preventScroll:true});anchor.current=null;};
    function navigate(next){dismiss();if(next!==tab)setKey('');setTab(next);setConfirm('');setReview('');if(next==='settings'){setForm(settings);setProfile(memory.profile);setExplainMode(explainModeFor(settings));}root.current?.scrollTo({top:0});}
    useEffect(()=>{alive.current=true;call.ensureConnected();return()=>{alive.current=false;lookupTicket.current++;searchTicket.current++;call.stopSpeech();};},[]);
    useEffect(()=>{if(ready){const saved=call.getSnapshot();setForm(saved.settings);setProfile(saved.memory.profile);setExplainMode(explainModeFor(saved.settings));}},[ready]);
    useEffect(()=>{const saved=call.getSnapshot();if(saved.link==='ok'&&saved.phase==='idle')call.refresh().catch(()=>{});},[]);
    useEffect(()=>{if(live){setExcerpt([]);setResults(null);setQuery('');}},[live]);
    useEffect(()=>{if(!active)setComposerOpen(false);else if(textOnly)setComposerOpen(true);},[active,textOnly]);
    useEffect(()=>{
      const el=root.current;if(!el)return;
      const updateSize=()=>{const w=el.clientWidth||el.ownerDocument.defaultView?.innerWidth||0;setCompact(w>0&&w<=600);};
      updateSize();
      const ro=typeof ResizeObserver==='function'?new ResizeObserver(updateSize):null;
      ro?.observe(el);
      const win=el.ownerDocument.defaultView;win?.addEventListener('resize',updateSize);
      return()=>{ro?.disconnect();win?.removeEventListener('resize',updateSize);};
    },[]);
    useEffect(()=>{
      const el=root.current,win=el?.ownerDocument?.defaultView,vv=win?.visualViewport;
      if(!el||!vv||!mobileCallMode){el?.style.removeProperty('--es-vvh');return;}
      const sync=()=>{
        el.style.setProperty('--es-vvh',`${Math.round(vv.height)}px`);
        if(follow.current&&captionBox.current&&!pop)captionBox.current.scrollTop=captionBox.current.scrollHeight;
      };
      sync();
      vv.addEventListener('resize',sync);
      return()=>{vv.removeEventListener('resize',sync);el.style.removeProperty('--es-vvh');};
    },[mobileCallMode,pop]);
    const captionBox=useRef(null), follow=useRef(true);
    useLayoutEffect(()=>{const el=captionBox.current;if(follow.current&&el&&!pop)el.scrollTop=el.scrollHeight;},[messages,tab,mobileCallMode,composerOpen]);
    useEffect(()=>{const panel=root.current,doc=panel.ownerDocument;let timer,previous=null;
      function changed(){clearTimeout(timer);const s=doc.getSelection();if(!s||s.isCollapsed){previous?.clear();previous=null;return;}const node=s.anchorNode,element=node?.nodeType===1?node:node?.parentElement;
        const sentence=element?.closest('.es-sentence');if(!sentence||!panel.contains(sentence)||!sentence.contains(s.focusNode))return;previous=selectionHandlers.get(sentence);if(previous)timer=setTimeout(previous.selected,440);}
      doc.addEventListener('selectionchange',changed);return()=>{clearTimeout(timer);doc.removeEventListener('selectionchange',changed);};},[]);

    function start(playbackOnly=false){if(active||!ready)return;if(!settings.hasKey){navigate('settings');return;}follow.current=true;dismiss();setComposerOpen(Boolean(playbackOnly));void call.start({topic:topic.trim()||t('自由对话'),context:excerpt.map(x=>`${x.title}\n${x.snippet}`).join('\n\n'),playbackOnly:Boolean(playbackOnly)});}
    function sendText(e){e.preventDefault();const text=typing.trim();if(!text||!live)return;job('text',async()=>{await call.sendText(text);if(alive.current)setTyping(old=>old.trim()===text?'':old);notify(t('文字已发送。'));});}
    async function job(name,work){if(busyRef.current)return;busyRef.current=name;setBusy(name);try{await work();}catch(e){notify(describe(e),true);}finally{busyRef.current='';if(alive.current)setBusy('');}}
    async function switchProvider(next){if(next===settings.provider||active||!ready)return;await job('provider',async()=>{const s=await req('settings',{provider:next});setSettings(s);setForm(s);setKey('');setConfirm('');notify(t('已切换语音服务商。'));});}
    const update=async(action,payload,success)=>{const m=await req(action,payload);call.patch({memory:m});if(alive.current&&success)notify(t(success));return m;};
    function toggleShare(share){job('share',async()=>{setShareDraft(share);try{await update('profile',{share},share?'已开启学习记忆共享。':'已关闭学习记忆共享。');}finally{if(alive.current)setShareDraft(null);}});}
    function changeExplainMode(mode){
      setExplainMode(mode);
      if(mode==='default'){setForm(f=>({...f,explainProvider:'',explainModel:'',explainReasoningEffort:''}));return;}
      setForm(f=>{
        if(f.explainProvider&&f.explainModel)return f;
        if(settings.explainProvider&&settings.explainModel)return {...f,explainProvider:settings.explainProvider,explainModel:settings.explainModel,explainReasoningEffort:settings.explainReasoningEffort||''};
        const providers=Array.isArray(llmCatalog?.providers)?llmCatalog.providers:[],def=llmCatalog?.default||{};
        const providerId=providers.some(p=>p.id===def.provider)?def.provider:(providers[0]?.id||'');
        const entry=providers.find(p=>p.id===providerId),models=Array.isArray(entry?.models)?entry.models:[];
        const modelId=providerId===def.provider&&models.some(m=>m.id===def.model)?def.model:(models[0]?.id||'');
        return {...f,explainProvider:providerId,explainModel:modelId,explainReasoningEffort:''};
      });
    }
    function changeExplainProvider(providerId){
      const entry=llmCatalog?.providers?.find(p=>p.id===providerId),models=Array.isArray(entry?.models)?entry.models:[];
      setForm(f=>({...f,explainProvider:providerId,explainModel:models[0]?.id||'',explainReasoningEffort:''}));
    }
    function changeExplainModel(modelId){setForm(f=>({...f,explainModel:modelId,explainReasoningEffort:''}));}
    function saveExplainSettings(e){
      e.preventDefault();
      job('explainSettings',async()=>{
        const manual=explainMode==='manual';
        const payload={explainProvider:manual?(form.explainProvider||'').trim():'',explainModel:manual?(form.explainModel||'').trim():'',explainReasoningEffort:manual?(form.explainReasoningEffort||''):''};
        if(manual&&(!payload.explainProvider||!payload.explainModel))throw Error(t('请选择 AI 释义的 Provider 和模型。'));
        const s=await req('settings',payload);
        setSettings(s);
        setForm(f=>({...f,explainProvider:s.explainProvider||'',explainModel:s.explainModel||'',explainReasoningEffort:s.explainReasoningEffort||''}));
        setExplainMode(explainModeFor(s));
        notify(t('AI 释义设置已保存。'));
      });
    }
    function saveProfile(e){e.preventDefault();job('profile',async()=>{const {level,goal,notes}=profile;const m=await update('profile',{level,goal,notes},'学习档案已保存。');setProfile(m.profile);});}
    async function lookup(action,word,sentence,el,range){const ticket=++lookupTicket.current;if(el){anchor.current=el;setPlacement(null);}setPop(p=>{const nextRange=range!==undefined?range:(p?.sentence===sentence&&p?.word===word?p.range:findRangeForPhrase(sentence,word));return {word,sentence,action,range:nextRange,loading:true,result:el?null:p?.result,error:''};});
      try{const r=await req(action,{word,sentence});if(ticket===lookupTicket.current)setPop(p=>({word,sentence,action,range:range!==undefined?range:p?.range??null,loading:false,result:r,error:''}));}catch(e){if(ticket===lookupTicket.current)setPop(p=>({...p,loading:false,error:describe(e)}));}}
    const pick=React.useCallback((w,s,el,range)=>{lookup('lookup',w,s,el,range??findRangeForPhrase(s,w));},[]);
    function expandPop(direction){if(!pop?.range)return;const next=expandRange(pop.sentence,pop.range,direction);if(!next)return;lookup('lookup',next.phrase,pop.sentence,null,next.range);}
    const popOpen=!!pop, focusBubble=useRef(false);
    useLayoutEffect(()=>{if(!popOpen)return;const el=popEl.current,r=root.current;if(!el||!r)return;const doc=r.ownerDocument,win=doc.defaultView;
      function keydown(e){if(e.key==='Escape'){e.preventDefault();dismiss(true);}}
      if(compact){setPlacement(null);doc.addEventListener('keydown',keydown);return()=>doc.removeEventListener('keydown',keydown);}
      function position(){if(!anchor.current)return;const a=anchor.current.getBoundingClientRect(),b=r.getBoundingClientRect();const left=Math.max(8,b.left+6),right=Math.min(win.innerWidth-8,b.right-6),top=Math.max(6,b.top+5),bottom=Math.min(win.innerHeight-8,b.bottom-6);
        if(a.bottom<b.top||a.top>b.bottom){dismiss();return;}const width=Math.max(0,Math.min(350,right-left)),maxHeight=Math.max(64,bottom-top);const h=Math.min(el.offsetHeight,maxHeight),down=bottom-a.bottom-9,up=a.top-top-9;
        const x=Math.max(left,Math.min(right-width,a.left)),y=down>=h||down>=up?Math.max(top,Math.min(a.bottom+8,bottom-h)):Math.max(top,Math.min(a.top-8-h,bottom-h));
        // The panel can establish its own containing block. Anchor in the
        // scrollable root's padding box, not in viewport-fixed coordinates.
        const px=x-b.left-r.clientLeft+r.scrollLeft,py=y-b.top-r.clientTop+r.scrollTop;
        setPlacement(p=>p&&p.left===px&&p.top===py&&p.width===width&&p.maxHeight===maxHeight?p:{left:px,top:py,width,maxHeight});}
      position();const ro=typeof ResizeObserver==='function'?new ResizeObserver(position):null;ro?.observe(el);ro?.observe(r);win.addEventListener('resize',position);r.addEventListener('scroll',position,true);
      function outside(e){if(!el.contains(e.target)&&!(anchor.current?.contains?.(e.target)))dismiss();}
      doc.addEventListener('pointerdown',outside);doc.addEventListener('keydown',keydown);return()=>{ro?.disconnect();win.removeEventListener('resize',position);r.removeEventListener('scroll',position,true);doc.removeEventListener('pointerdown',outside);doc.removeEventListener('keydown',keydown);};
    },[compact,popOpen,pop?.word,pop?.sentence,pop?.loading,pop?.result,pop?.error]);
    useLayoutEffect(()=>{if(!popOpen){focusBubble.current=false;return;}if(!placement||focusBubble.current)return;focusBubble.current=true;if(anchor.current?.matches?.(':focus-visible'))popEl.current?.querySelector('button')?.focus({preventScroll:true});},[placement,popOpen]);
    function search(){const q=query.trim();if(!q)return;const k=++searchTicket.current;setSearching(true);setResults(null);req('search',{query:q}).then(list=>{if(k===searchTicket.current)setResults(Array.isArray(list)?list:[]);},err=>{if(k===searchTicket.current)notify(describe(err),true);}).finally(()=>{if(k===searchTicket.current)setSearching(false);});}
    const exKey=x=>`${x.title}\n${x.snippet}`;
    function choose(x){const k=exKey(x);if(excerpt.some(e=>exKey(e)===k)){setExcerpt(excerpt.filter(e=>exKey(e)!==k));return;}if(excerpt.length>=3||[...excerpt,x].map(exKey).join('\n\n').length>1800){notify(t('话题素材已达上限，请先移除一条。'),true);return;}setExcerpt([...excerpt,x]);}
    function removeBtn(action,id,payload){const target=`${action}:${id}`;return confirm===target?<span className="es-actions"><Btn variant="danger" disabled={!!busy} onClick={()=>job('remove',async()=>{await update(action,payload,'已删除。');setConfirm('');if(action==='removeSession')setReview('');})}>{t('确认删除')}</Btn><Btn variant="flat" onClick={()=>setConfirm('')}>{t('取消')}</Btn></span>:<Btn icon="trash" variant="icononly" aria-label={t('删除')} title={t('删除')} disabled={!ready||!!busy} onClick={()=>setConfirm(target)}/>;}
    const stateLabel=link==='down'?'本机连接中断':link==='pending'?'正在读取工作台':({idle:'准备就绪',permission:'在本机准备麦克风',connecting:'正在连接千问',live:'实时对话中',paused:'已暂停',stopping:'正在结束'})[phase];
    const rows=memory.words || [], sessions=memory.sessions || [], detail=review?sessions.find(x=>x.id===review):null;
    const saved=pop&&rows.some(x=>x.word?.toLowerCase()===(pop.result?.word||pop.word).toLowerCase());
    const popExpand=pop?.range?expansionOptions(pop.sentence,pop.range):null;
    const showNoMicShortcut=Boolean(notice?.err&&!active&&settings.hasKey&&notice.text.includes('无麦文字练习'));
    function saveWord(){const w=pop?.result;if(!w)return;job('word',()=>update('word',{word:w.word||pop.word,lemma:w.lemma||w.word||pop.word,meaning:w.meaning||'',phonetic:w.phonetic||'',sentence:pop.sentence,example:w.example||'',translation:w.translation||''},'已保存到生词本。'));}
    function transcript(lines){
      const visible=(lines||[]).filter(m=>m&&(m.role==='user'||m.role==='assistant')&&String(m.text||'').trim());
      if(!visible.length)return <p className="es-muted es-bubble-empty">{t('正在等待第一句…')}</p>;
      return visible.map((m,i)=>{
        const self=m.role==='user',text=String(m.text);
        return <div className={'es-bubble-row'+(self?' es-me':'')} key={m.id||i}>
          {!self&&<span className="es-avatar es-avatar-ai" aria-hidden="true"><Icon name="headphones" size={15}/></span>}
          <div className="es-bubble-stack">
            <span className="es-bubble-name">{t(self?'你':'对话伙伴')}{m.final===false&&<em className="es-bubble-live"> · {t('转写中')}</em>}</span>
            <div className="es-bubble-body"><Sentence text={text} onPick={pick}/></div>
            {!self&&m.webSearch?.count>0&&<div className="es-search-evidence"><span className="es-search-badge"><Icon name="search" size={12}/>{t('已搜索')}</span>{m.webSearch.sources?.length>0&&<ul aria-label={t('搜索来源')}>{m.webSearch.sources.map(source=>{const href=sourceHref(source.url);return href?<li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{source.title}</a></li>:null;})}</ul>}</div>}
            <button type="button" className="es-bubble-read" onClick={()=>speak(text)} title={t('朗读')} aria-label={t('朗读')+' · '+text.slice(0,60)}><Icon name="audio" size={12}/>{t('朗读')}</button>
          </div>
          {self&&<span className="es-avatar es-avatar-me" aria-hidden="true">{t('你').slice(0,1)}</span>}
        </div>;
      });
    }
    return <div className={'es-root'+(mobileCallMode?' es-root-oncall':'')} data-dsh-adapt="off" ref={root}><style>{css}</style>{mobileCallMode?<div className="es-mobile-call">
      <header className="es-mcall-top">
        <div className="es-mcall-meta">
          <span className={'es-status'+(live?' es-live':phase==='paused'?' es-paused':'')} role="status"><i/>{t(stateLabel)}{(live||phase==='paused')&&' · '+clock(elapsed)}</span>
          {live&&!textOnly&&<meter className="es-mcall-meter" min="0" max="1" value={muted?0:level} aria-label={t('麦克风输入音量')} title={t('麦克风输入音量')}/>}
          {textOnly&&<span className="es-label">{t('无麦模式')}</span>}
        </div>
        <div className="es-header-actions">
          {(live||phase==='paused')&&!textOnly&&<Btn icon="keyboard" variant={composerOpen?'soft':'plain'} aria-pressed={composerOpen} aria-label={t(composerOpen?'收起键盘':'输入文字')} title={t(composerOpen?'收起键盘':'输入文字')} onClick={()=>setComposerOpen(v=>!v)}/>}
          <Btn icon="tune" variant="plain" aria-label={t('设置')} title={t('设置')} onClick={()=>navigate('settings')}/>
        </div>
      </header>
      {(phase==='connecting'||phase==='permission'||phase==='stopping'||link==='pending')&&<progress className="es-progress es-mcall-progress" aria-label={t(stateLabel)}/>}
      {notice&&<div role={notice.err?'alert':'status'} className={'es-notice es-mcall-notice'+(notice.err?' es-error':'')}><span>{notice.text}</span><Btn variant="icononly" icon="close" aria-label={t('关闭')} onClick={call.dismissNotice}/></div>}
      <div className="es-captions es-mcall-captions" ref={captionBox} onScroll={e=>{const el=e.currentTarget;follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<48;}}>{transcript(messages)}</div>
      <div className="es-mcall-dock">
        <div className="es-mcall-hint">{live&&responding?t('正在接收回复'):phase==='paused'?t('已暂停，点击「继续」恢复对话…'):textOnly&&live?t('无麦模式：外教照常语音回复，请在下方打字或用手机键盘语音输入。'):live&&muted?t('麦克风已静音，可继续使用文字。'):t('点词查释义，底部可一键扩成短语')}</div>
        {(live||phase==='paused')&&(textOnly||composerOpen)&&<form className="es-inputrow" onSubmit={sendText}><input aria-label={t('也可以输入英文…')} placeholder={phase==='paused'?t('已暂停，点击「继续」恢复对话…'):t('也可以输入英文…')} value={typing} disabled={phase==='paused'} maxLength={2000} onChange={e=>setTyping(e.target.value)}/><button className="es-btn es-primary" disabled={!live||!typing.trim()||!!busy} type="submit"><Icon name="send"/>{t('发送')}</button></form>}
        <div className="es-mcall-controls" role="group" aria-label={t('通话控制')}>
          {live&&!textOnly&&<Btn icon={muted?'mute':'mic'} variant={muted?'soft':'plain'} aria-pressed={muted} onClick={mute}>{t(muted?'开启麦克风':'静音')}</Btn>}
          {(live||phase==='paused')&&<Btn icon={phase==='paused'?'play':'pause'} variant={phase==='paused'?'soft':'plain'} onClick={phase==='paused'?resume:pause}>{t(phase==='paused'?'继续练习':'暂停')}</Btn>}
          {live&&<Btn icon="stop" variant="plain" onClick={interrupt}>{t('打断回复')}</Btn>}
          <Btn icon="stop" variant="primary" className="es-mcall-end" disabled={phase==='stopping'} onClick={end}>{t(live||phase==='paused'?'结束并保存':'取消连接')}</Btn>
        </div>
      </div>
    </div>:<div className="es-wrap">
      <header className="es-header"><div className="es-brand"><span className="es-brandmark"><Icon name="mark" size={26}/></span><div><span className="es-kicker">ENGLISH STUDIO</span><h1>{t('英语工作台')}</h1></div></div><div className="es-header-actions">{active&&tab!=='practice'&&<Btn icon="mic" onClick={()=>navigate('practice')}>{t('返回通话')}</Btn>}<Btn icon="tune" variant={tab==='settings'?'soft':'plain'} aria-current={tab==='settings'?'page':undefined} onClick={()=>navigate('settings')}>{t('设置')}</Btn></div></header>
      <nav className="es-nav" aria-label={t('工作台导航')}>{[['practice','headphones','口语练习'],['words','book','生词本'],['history','history','练习历史']].map(([id,icon,label])=><button type="button" key={id} aria-current={tab===id?'page':undefined} className={tab===id?'es-selected':''} onClick={()=>navigate(id)}><Icon name={icon}/>{t(label)}{id==='words'&&rows.length>0&&<span className="es-count">{rows.length}</span>}</button>)}</nav>
      {notice&&<div role={notice.err?'alert':'status'} className={'es-notice'+(notice.err?' es-error':'')}><span>{notice.text}</span>{showNoMicShortcut&&<Btn variant="soft" onClick={()=>start(true)}>{t('改用无麦文字练习')}</Btn>}{link==='down'&&<Btn onClick={call.ensureConnected}>{t('重连')}</Btn>}<Btn variant="icononly" icon="close" aria-label={t('关闭')} onClick={call.dismissNotice}/></div>}
      {link==='down'&&!notice&&<div className="es-notice es-error">{t('本机连接中断')}<Btn onClick={call.ensureConnected}>{t('重连')}</Btn></div>}
      {saveFailed&&ready&&!active&&<div className="es-notice"><Btn onClick={retrySave} disabled={!!busy}>{t('重试保存字幕')}</Btn></div>}
      {tab==='practice'&&<div className="es-grid"><main className="es-stream">
        <section className={'es-card es-hero'+(live?' es-onair':'')}><div className="es-hero-top"><span className="es-kicker"><Icon name="headphones" size={14}/> SPEAKING ROOM</span><span className={'es-status'+(live?' es-live':phase==='paused'?' es-paused':'')} role="status"><i/>{t(stateLabel)}{(live||phase==='paused')&&' · '+clock(elapsed)}</span></div>
          <h2>{t(active?'实时语音练习':'用英语聊一会儿')}</h2><p className="es-hero-description">{t(({idle:settings.provider==="tokenhub"?'选择话题，与混元自然交谈。':'选择话题，与千问自然交谈。遇到陌生表达，直接在字幕上选词。',permission:'请允许浏览器使用麦克风。若授权框未出现，请检查浏览器的麦克风权限。',connecting:'正在建立语音连接，准备好后就可以开口。',live:textOnly?'无麦模式：外教照常语音回复，请在下方打字或用手机键盘语音输入。':muted?'麦克风已静音，可继续使用文字。':'直接开口即可；你说话时会打断当前回复。',paused:'已暂停：麦克风、播放与计时已停止，话题上下文保留中。点「继续练习」接着刚才的话题聊。',stopping:'正在保存本次字幕并释放麦克风。'})[phase])}</p>
          {(phase==='connecting'||phase==='permission'||phase==='stopping'||link==='pending')&&<progress className="es-progress" aria-label={t(stateLabel)}/>}
          <div className="es-hero-bottom"><div className="es-actions">{!active?<><Btn variant="primary" icon={settings.hasKey?'mic':'key'} disabled={!ready} onClick={()=>start(false)}>{t(settings.hasKey?'开始语音练习':'配置语音连接')}<Icon name="arrow" size={14}/></Btn>{settings.hasKey&&settings.provider!=='tokenhub'&&<Btn variant="plain" icon="keyboard" disabled={!ready} onClick={()=>start(true)}>{t('无麦文字练习')}</Btn>}</>:<><Btn icon="stop" variant="primary" disabled={phase==='stopping'} onClick={end}>{t(live||phase==='paused'?'结束并保存':'取消连接')}</Btn>{(live||phase==='paused')&&<Btn icon={phase==='paused'?'play':'pause'} variant={phase==='paused'?'soft':'plain'} onClick={phase==='paused'?resume:pause}>{t(phase==='paused'?'继续练习':'暂停')}</Btn>}{live&&!textOnly&&<Btn icon={muted?'mute':'mic'} aria-pressed={muted} onClick={mute}>{t(muted?'开启麦克风':'静音')}</Btn>}{live&&<Btn icon="stop" variant="flat" onClick={interrupt}>{t('打断回复')}</Btn>}</>}</div>
          {live&&!textOnly&&<meter min="0" max="1" value={muted?0:level} aria-label={t('麦克风输入音量')} title={t('麦克风输入音量')}/>}</div>
          {(live||phase==='paused')&&<small className="es-footnote">{t('切换 DSH 页面不会结束通话；可在悬浮窗静音、暂停或结束。')}</small>}
          {!active&&<small className="es-footnote">{!ready?t(stateLabel):settings.hasKey?(settings.provider==='tokenhub'?t('开始后，麦克风音频会发送至腾讯云 TokenHub（混元 Hy Realtime，音色 f1）。本次附带 {count} 条聊天摘录，仅使用一次；字幕保存在本机。',{count:excerpt.length}):t('开始后，麦克风音频会发送至百炼（{region}）。本次附带 {count} 条聊天摘录，仅使用一次；字幕保存在本机。',{region:t(settings.region==='sg'?'新加坡':'北京'),count:excerpt.length})):settings.provider==='tokenhub'?t('需要腾讯云 TokenHub API Key；可在设置中切回百炼千问'):t('需要百炼 API Key；下方划词示例不需要密钥。')}{compact&&settings.hasKey&&<span> {t('建议佩戴耳机，可减少外放回声。')}</span>}{ready&&settings.provider!=='tokenhub'&&settings.webSearch!==false&&settings.webSearchSupported&&<span className="es-search-badge"><Icon name="search" size={12}/>{t('联网搜索已开启 · 按需搜索')}</span>}</small>}
        </section>
        {(active||messages.length>0)&&<section className="es-card es-pad"><Head over="TRANSCRIPT" title={live||phase==='paused'?'实时字幕':'本次字幕'} aside={<span className="es-meta">{(live?t(responding?'正在接收回复':'等待输入'):phase==='paused'?t('已暂停'):'')}{cost>0?' · '+t('本次估算：¥')+cost.toFixed(4):''}</span>}/><div className="es-captions" ref={captionBox} onScroll={e=>{const el=e.currentTarget;follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<48;}}>{transcript(messages)}</div>{(live||phase==='paused')&&<form className="es-inputrow" onSubmit={sendText}><input aria-label={t('也可以输入英文…')} placeholder={phase==='paused'?t('已暂停，点击「继续」恢复对话…'):t('也可以输入英文…')} value={typing} disabled={phase==='paused'} maxLength={2000} onChange={e=>setTyping(e.target.value)}/><button className="es-btn" disabled={!live||!typing.trim()||!!busy} type="submit"><Icon name="send"/>{t('发送')}</button></form>}</section>}
        <section className="es-card es-sample es-pad"><Head over="PHRASE LAB" title="互动示例" aside={<span className="es-label">{t(compact?'点词查释义，底部可一键扩成短语':'点击单词，拖选短语')}</span>}/><div className="es-quote"><Icon name="quote" size={22}/><p lang="en"><Sentence text={SAMPLE} onPick={pick} example/></p><button className="es-textbutton" onClick={()=>setTranslated(!translated)} aria-expanded={translated}>{t(translated?'收起参考译文':'展开参考译文')}<Icon name="chevron" size={13}/></button>{translated&&<div className="es-translation" lang="zh">让我们想想，该怎么解决这个问题。</div>}</div><div className="es-examples"><span>{t('试试这三个表达')}</span>{['figure out','address','issue'].map(w=><button key={w} type="button" className="es-chip" onClick={e=>pick(w,SAMPLE,e.currentTarget)}>{w}<Icon name="arrow" size={12}/></button>)}</div></section>
      </main><aside className="es-stream">
        <section className="es-card es-pad"><Head over="TOPIC" title="本次话题" aside={<span className="es-heading-icon"><Icon name="topic"/></span>}/><input className="es-topic-input" aria-label={t('本次话题')} value={topic} maxLength={300} disabled={active} onChange={e=>setTopic(e.target.value)} placeholder={t('写下想练习的话题')}/><div className="es-chips">{['自由对话','咖啡店点单','工作沟通','旅行问路'].map(x=><button type="button" disabled={active} key={x} className={'es-chip'+((topic||t('自由对话'))===t(x)?' es-chosen':'')} aria-pressed={(topic||t('自由对话'))===t(x)} onClick={()=>setTopic(t(x))}>{t(x)}</button>)}</div>
          <details className="es-context"><summary><Icon name="link" size={15}/>{t('添加聊天摘录')}{!!excerpt.length&&<span className="es-count">{excerpt.length}</span>}<Icon name="chevron" size={14}/></summary><p className="es-help">{t('从 DSH 聊天中搜索，只有你选中的摘录会作为本次话题素材。')}</p><form className="es-inputrow" onSubmit={e=>{e.preventDefault();search();}}><input value={query} onChange={e=>{setQuery(e.target.value);++searchTicket.current;setResults(null);setSearching(false);}} maxLength={150} disabled={active} aria-label={t('搜索聊天关键词')} placeholder={t('搜索聊天关键词')}/><button type="submit" className="es-btn" title={t('搜索')} aria-label={t('搜索')} disabled={!ready||active||searching||!query.trim()}><Icon name="search"/></button></form>{searching&&<progress className="es-progress" aria-label={t('搜索中…')}/>} {results&&<div className="es-searchlist">{results.length===0&&<p className="es-muted">{t('没有找到匹配的摘录。')}</p>}{results.map((x,i)=><label className="es-excerpt" key={i}><input type="checkbox" disabled={active} checked={excerpt.some(y=>exKey(y)===exKey(x))} onChange={()=>choose(x)}/><span><b>{x.title}</b><small>{x.snippet}</small></span></label>)}</div>}{excerpt.length>0&&<div className="es-picked"><b>{t('已选择摘录')}</b>{excerpt.map((x,i)=><div key={i}><span>{x.title}</span><Btn icon="close" variant="icononly" disabled={active} title={t('移除')} aria-label={t('移除')} onClick={()=>choose(x)}/></div>)}</div>}</details>
        </section>
        <section className="es-card es-pad es-notebook"><Head over="NOTEBOOK" title="最近生词" aside={<span className="es-heading-icon"><Icon name="bookmark"/></span>}/>{rows.length?<div className="es-miniwords">{rows.slice(0,3).map(w=><button type="button" key={w.word} onClick={e=>pick(w.word,w.sentence||w.example||'',e.currentTarget)}><strong>{w.word}</strong><span>{w.meaning}</span></button>)}</div>:<p className="es-help">{t('尚无生词。点击示例中的单词，即可查看释义并收藏。')}</p>}<button type="button" className="es-textbutton" onClick={()=>navigate('words')}>{t('全部生词')}<Icon name="arrow" size={14}/></button></section>
      </aside></div>}
      {tab==='words'&&<section className="es-card es-pad"><Head over="WORDBOOK" title="收藏的单词和短语" aside={<span className="es-count">{rows.length}</span>}/>{rows.length===0?<Blank icon="bookmark" title="还没有收藏的表达" body="前往练习，点选一个英文单词或划选短语，再点击「收藏」。" action={<Btn onClick={()=>navigate('practice')} icon="arrow">{t('去试试划词')}</Btn>}/>:<><div className="es-filter"><Icon name="search"/><input placeholder={t('筛选生词')} aria-label={t('筛选生词')} value={filter} onChange={e=>setFilter(e.target.value)}/></div>{!rows.some(x=>`${x.word} ${x.meaning}`.toLowerCase().includes(filter.trim().toLowerCase()))&&<p className="es-help">{t('未找到匹配的生词。')}</p>}{rows.filter(x=>`${x.word} ${x.meaning}`.toLowerCase().includes(filter.trim().toLowerCase())).map(w=><article className="es-entry" key={w.word}><div className="es-entryhead"><div><button className="es-wordtitle" type="button" onClick={e=>pick(w.word,w.sentence||w.example||'',e.currentTarget)}>{w.word}</button> <span className="es-meta">{w.phonetic}</span></div><div className="es-actions"><Btn variant="icononly" icon="audio" title={t('朗读')} aria-label={t('朗读')} onClick={()=>speak(w.word)}/>{removeBtn('removeWord',w.word,{word:w.word})}</div></div><p>{w.meaning}</p>{(w.sentence||w.example)&&<div className="es-original"><Sentence text={w.sentence||w.example} onPick={pick}/></div>}</article>)}</>}</section>}
      {tab==='history'&&<section className="es-card es-pad"><Head over="PRACTICE LOG" title={detail?detail.title:'回顾本机保存的对话'} aside={detail?<Btn variant="flat" icon="back" onClick={()=>{setReview('');setConfirm('');dismiss();}}>{t('返回历史')}</Btn>:<span className="es-count">{sessions.length}</span>}/>{detail?<><p className="es-meta">{date(detail.at)} · {clock(detail.duration||0)}</p><div className="es-history-chat">{detail.messages?.length?transcript(detail.messages):t('没有字幕')}</div></>:sessions.length?sessions.map(s=><div key={s.id} className="es-historyrow"><button className="es-historylink" type="button" onClick={()=>{setReview(s.id);setConfirm('');}}><span className="es-historyglyph"><Icon name="history"/></span><span><b>{s.title}</b><small>{date(s.at)} · {clock(s.duration||0)} · {s.messages?.length||0} {t('条字幕')}</small></span><Icon name="arrow" size={15}/></button>{removeBtn('removeSession',s.id,{id:s.id})}</div>):<Blank icon="history" title="还没有练习记录" body="完成一次有字幕的语音练习后，可以在这里逐句回看和查词。" action={<Btn icon="arrow" onClick={()=>navigate('practice')}>{t('去练习')}</Btn>}/>}</section>}
      {tab==='settings'&&<div className="es-settings"><section className="es-card es-pad"><Head over="VOICE CONNECTION" title="语音连接"/><div className="es-chips" role="group" aria-label={t('语音服务商')} style={{marginBottom:12}}><button type="button" className={'es-chip'+(settings.provider!=='tokenhub'?' es-chosen':'')} disabled={!ready||active||!!busy} onClick={()=>switchProvider('dashscope')}>{t('百炼 · 通义千问')}</button><button type="button" className={'es-chip'+(settings.provider==='tokenhub'?' es-chosen':'')} disabled={!ready||active||!!busy} onClick={()=>switchProvider('tokenhub')}>{t('腾讯云 · 混元')}</button></div>{settings.provider!=='tokenhub'?(<><div className={'es-keyhint'+(settings.hasKey?' es-keyok':'')}><Icon name={settings.hasKey?'check':'key'}/><div><b>{t(settings.hasKey?'已配置密钥':'未配置密钥')}</b><small>{t(settings.hasKey?'在本机保存密钥，密钥不会回显。':'在阿里云百炼控制台，为所选地域创建 API Key，再填入下方。')}</small></div></div>
        <form onSubmit={e=>{e.preventDefault();job('settings',async()=>{const p={model:form.model.trim(),region:form.region,voice:voiceValue,workspace:form.workspace.trim(),webSearch:form.webSearch!==false,silenceDurationMs:form.silenceDurationMs??TURN_SILENCE_DEFAULT_MS};if(key.trim())p.key=key.trim();const s=await req('settings',p);setSettings(s);setForm(s);setKey('');notify(t('连接设置已保存。'));});}}><fieldset disabled={!ready||active||!!busy}><label className="es-field">{t('百炼 API Key')}<input type="password" autoComplete="off" spellCheck={false} value={key} maxLength={8192} onChange={e=>setKey(e.target.value)} placeholder={t(settings.hasKey?'留空保留现有密钥':'输入 API Key')}/></label><label className="es-field">{t('地域')}<select value={form.region} onChange={e=>setForm({...form,region:e.target.value})}><option value="cn">{t('中国内地（北京）')}</option><option value="sg">{t('国际（新加坡）')}</option></select></label><label className="es-field">{t('模型')}<input value={form.model} spellCheck={false} required maxLength={100} onChange={e=>setForm({...form,model:e.target.value})}/></label>
          <div className="es-field">
            <label htmlFor="es-voice-select">{t('音色')}</label>
            <select id="es-voice-select" value={voiceValue} disabled={!voiceValue} aria-describedby="es-voice-note" onChange={e=>setForm({...form,voice:e.target.value})}>
              {!voiceValue&&<option value="">{t('请先选择支持的模型和地域。')}</option>}
              {voiceValue&&!voiceCatalog.voices.some(v=>v.id===voiceValue)&&<option value={voiceValue}>{t('{voice}（当前设置，未列在目录中）',{voice:voiceValue})}</option>}
              {voiceCatalog.voices.map(({id,name})=><option key={id} value={id}>{id===name||(loc?.getLocale().active??'zh')!=='zh'?id:`${name} · ${id}`}</option>)}
            </select>
            <p id="es-voice-note" className="es-help">{t(!voiceCatalog.voices.length?'该模型和地域组合暂无音色目录。':officialVoices?.key!==voiceKey&&ready?'正在更新官方音色…':voiceCatalog.source==='official'?'已同步百炼官方音色':voiceCatalog.source==='cached'?'暂未更新，显示最近获取的列表':'暂未更新，显示内置音色')} · <a href={VOICE_LIST_URL} target="_blank" rel="noopener noreferrer" className="es-voice-doc">{t('官方音色列表')}</a></p>
            {voiceValue&&voiceValue!==form.voice&&<p className="es-help">{t('原选音色不在此目录，保存时将使用 {voice}；也可另选。',{voice:voiceValue})}</p>}
          </div><label className="es-switchrow es-web-search-setting"><span><b>{t('联网搜索')}</b><small id="es-web-search-help">{t(modelSupportsSearch(form.model)?'按需查找最新信息；普通口语练习不必搜索。实际调用可能产生额外费用。保存后，下次练习生效。':'当前模型不支持百炼联网搜索。')}</small></span><input type="checkbox" role="switch" aria-label={t('联网搜索')} aria-describedby="es-web-search-help" checked={modelSupportsSearch(form.model)&&form.webSearch!==false} disabled={!modelSupportsSearch(form.model)} onChange={e=>setForm({...form,webSearch:e.target.checked})}/></label><label className="es-field">{t('业务空间 ID（可选）')}<input value={form.workspace} spellCheck={false} maxLength={100} placeholder={t('使用默认业务空间')} onChange={e=>setForm({...form,workspace:e.target.value})}/></label>
          <div className="es-vad">
            <div className="es-vad-head"><label htmlFor="es-turn-silence">{t('断句等待')}</label><output htmlFor="es-turn-silence" className="es-vad-value" aria-hidden="true">{t('{seconds} 秒',{seconds:((form.silenceDurationMs??TURN_SILENCE_DEFAULT_MS)/1000).toFixed(1)})}</output></div>
            <input id="es-turn-silence" type="range" min={TURN_SILENCE_MIN_MS} max={TURN_SILENCE_MAX_MS} step={TURN_SILENCE_STEP_MS} value={form.silenceDurationMs??TURN_SILENCE_DEFAULT_MS} aria-describedby="es-turn-help" aria-valuetext={t('{seconds} 秒',{seconds:((form.silenceDurationMs??TURN_SILENCE_DEFAULT_MS)/1000).toFixed(1)})} onChange={e=>setForm({...form,silenceDurationMs:e.target.valueAsNumber})}/>
            <div className="es-vad-scale" aria-hidden="true"><span>{t('接话更快')}</span><span>{t('多留一点停顿')}</span></div>
            <p id="es-turn-help" className="es-help">{t('停顿达到这个时长，模型才会判断你说完。调长可减少找词时被打断；保存后从下一次练习生效。')}</p>
          </div>
          <div className="es-actions"><button type="submit" className="es-btn es-primary" disabled={!voiceValue}>{t(busy==='settings'?'正在保存…':'保存连接设置')}</button>{settings.hasKey&&(confirm==='key'?<><Btn variant="danger" onClick={()=>job('key',async()=>{const s=await req('settings',{clearKey:true});setSettings(s);setKey('');setConfirm('');notify(t('已清除插件保存的密钥；环境密钥仍可生效。'));})}>{t('确认清除密钥')}</Btn><Btn variant="flat" onClick={()=>setConfirm('')}>{t('取消')}</Btn></>:<Btn variant="flat" onClick={()=>setConfirm('key')}>{t('清除保存的密钥')}</Btn>)}</div></fieldset></form></>) : (<div className="es-hy-form">
        <div className={'es-keyhint'+(settings.hasKey?' es-keyok':'')}><Icon name={settings.hasKey?'check':'key'}/><div><b>{t(settings.hasKey?'已配置密钥':'未配置密钥')}</b><small>{t('在腾讯云 TokenHub 控制台获取 API Key 后填入下方（与百炼密钥分开保存）。')}</small></div></div>
        <form onSubmit={e=>{e.preventDefault();job('hySettings',async()=>{const p={provider:'tokenhub',hyVad:form.hyVad||'server_duplex_vad',hySpeculation:form.hySpeculation===true,hySearch:form.hySearch===true};if(key.trim())p.key=key.trim();const s=await req('settings',p);setSettings(s);setForm(s);setKey('');notify(t('混元参数已保存。'));});}}>
          <fieldset disabled={!ready||active||!!busy}>
            <label className="es-field">{t('腾讯云 TokenHub API Key')}<input type="password" autoComplete="off" spellCheck={false} value={key} maxLength={8192} onChange={e=>setKey(e.target.value)} placeholder={t(settings.hasKey?'留空保留现有密钥':'输入 API Key')}/></label>
            <label className="es-field">{t('断句方式（混元）')}<select value={form.hyVad||'server_duplex_vad'} onChange={e=>setForm({...form,hyVad:e.target.value})}><option value="server_duplex_vad">{t('语义双工断句（推荐，减少抢话）')}</option><option value="server_vad">{t('普通服务端断句')}</option></select></label>
            <div className="es-keyhint"><div><b>{t('当前开放音色：f1（通用女声）')}</b><small>{t('混元 B 端当前仅开放 f1 音色。')}</small></div></div>
            <label className="es-switchrow es-web-search-setting"><span><b>{t('停顿预推理（默认关闭，省钱）')}</b><small>{t('关闭后只在你完整说完才推理。开启后首包更快，但你停顿时提前触发又被撤销的推理同样扣费。')}</small></span><input type="checkbox" role="switch" checked={form.hySpeculation===true} onChange={e=>setForm({...form,hySpeculation:e.target.checked})}/></label>
            <label className="es-switchrow es-web-search-setting"><span><b>{t('混元托管联网搜索（默认关闭）')}</b><small>{t('开启后按 ¥0.026/次额外计费；普通口语练习建议保持关闭。')}</small></span><input type="checkbox" role="switch" checked={form.hySearch===true} onChange={e=>setForm({...form,hySearch:e.target.checked})}/></label>
            <div className="es-actions"><button type="submit" className="es-btn es-primary">{t(busy==='hySettings'?'正在保存…':'保存连接设置')}</button>{settings.hasKey&&(confirm==='key'?<><Btn variant="danger" onClick={()=>job('hyKeyClear',async()=>{const s=await req('settings',{provider:'tokenhub',clearKey:true});setSettings(s);setKey('');setConfirm('');notify(t('已清除插件保存的密钥；环境密钥仍可生效。'));})}>{t('确认清除密钥')}</Btn><Btn variant="flat" onClick={()=>setConfirm('')}>{t('取消')}</Btn></>:<Btn variant="flat" onClick={()=>setConfirm('key')}>{t('清除保存的密钥')}</Btn>)}</div>
            <p className="es-help">{t('在设置中保存后，混元下次练习生效。')} {t('混元按 Token 计费，语音与字幕均计入用量。')}</p>
          </fieldset>
        </form>
      </div>)}
{active&&<p className="es-help">{t('结束当前练习后可修改连接。')}</p>}</section>
        <section className="es-card es-pad"><Head over="AI LOOKUP" title="AI 释义模型"/><p className="es-help es-ai-help">{t('只影响划词 AI 释义，不会更改语音连接或 DSH 默认模型。练习中也可保存。')}</p><form onSubmit={saveExplainSettings}><fieldset disabled={!ready||!!busy}>
          <label className="es-field">{t('模型来源')}<select value={explainMode} onChange={e=>changeExplainMode(e.target.value)}><option value="default">{t('跟随 DSH 默认模型')}</option><option value="manual">{t('手动指定')}</option></select></label>
          {explainMode==='default'&&<>{llmCatalogLoading&&!llmCatalog&&<p className="es-help">{t('正在读取 DSH 默认模型…')}</p>}{llmCatalog&&defaultExplainLabel&&<p className="es-help">{t('当前 DSH 默认模型：{model}',{model:defaultExplainLabel})}</p>}{llmCatalog&&!defaultExplainLabel&&<p className="es-help">{t('DSH 当前未配置默认模型；请选择手动指定。')}</p>}</>}
          {explainMode==='manual'&&<><div className="es-twocol">
            <label className="es-field">{t('Provider')}<select value={form.explainProvider||''} onChange={e=>changeExplainProvider(e.target.value)}>{!form.explainProvider&&<option value="">{t(explainProviders.length?'请选择 Provider':(llmCatalogLoading||(!llmCatalog&&!llmCatalogError))?'正在读取模型目录…':'暂无可选 Provider')}</option>}{form.explainProvider&&!explainProviders.some(p=>p.id===form.explainProvider)&&<option value={form.explainProvider}>{t('{value}（当前设置，未列在目录中）',{value:form.explainProvider})}</option>}{explainProviders.map(p=><option key={p.id} value={p.id}>{p.name&&p.name!==p.id?`${p.name} · ${p.id}`:p.id}</option>)}</select></label>
            <label className="es-field">{t('模型')}<select value={form.explainModel||''} onChange={e=>changeExplainModel(e.target.value)} disabled={!form.explainProvider}>{!form.explainModel&&<option value="">{t(!form.explainProvider?'请先选择 Provider':(llmCatalogLoading||(!llmCatalog&&!llmCatalogError))?'正在读取模型目录…':(explainModels.length?'请选择模型':'暂无可选模型'))}</option>}{form.explainModel&&!explainModels.some(m=>m.id===form.explainModel)&&<option value={form.explainModel}>{t('{value}（当前设置，未列在目录中）',{value:form.explainModel})}</option>}{explainModels.map(m=><option key={m.id} value={m.id}>{m.name&&m.name!==m.id?`${m.name} · ${m.id}`:m.id}</option>)}</select></label>
          </div>
          <label className="es-field">{t('推理强度')}<select value={form.explainReasoningEffort||''} onChange={e=>setForm({...form,explainReasoningEffort:e.target.value})} disabled={!!currentExplainInfo?.loading}><option value="">{currentExplainInfo?.defaultEffort?t('使用模型默认值（{effort}）',{effort:currentExplainInfo.defaultEffort}):t('使用模型默认值')}</option>{explainEfforts.map(e=><option key={e.id} value={e.id}>{e.name&&e.name!==e.id?`${e.name} · ${e.id}`:e.id}</option>)}{form.explainReasoningEffort&&!explainEfforts.some(e=>e.id===form.explainReasoningEffort)&&<option value={form.explainReasoningEffort}>{t('{value}（当前设置，未列在目录中）',{value:form.explainReasoningEffort})}</option>}</select></label>
          {currentExplainInfo?.loading&&<p className="es-help">{t('正在读取推理强度…')}</p>}{currentExplainInfo&&!currentExplainInfo.loading&&!currentExplainInfo.error&&explainEfforts.length===0&&<p className="es-help">{t('此模型未提供可选的推理强度，将使用模型默认值。')}</p>}{currentExplainInfo?.error&&<p className="es-help es-ai-error">{t('无法读取此模型的推理强度选项，将使用模型默认值。')}</p>}</>}
          {llmCatalogError&&<p className="es-help es-ai-error">{t('无法读取 DSH 模型目录：{error}',{error:llmCatalogError})} <button type="button" className="es-textbutton" onClick={loadLlmCatalog}>{t('重试')}</button></p>}
          <div className="es-actions"><button type="submit" className="es-btn es-primary" disabled={!ready||(explainMode==='manual'&&(!form.explainProvider||!form.explainModel))}>{t(busy==='explainSettings'?'正在保存…':'保存 AI 释义设置')}</button></div>
        </fieldset></form></section>
        <section className="es-card es-pad"><Head over="LEARNER PROFILE" title="学习档案"/><form onSubmit={saveProfile}><fieldset disabled={!ready||!!busy}>
          <label className="es-field">{t('水平')}<input placeholder={t('例如：B1 / 中级')} value={profile.level||''} onChange={e=>setProfile({...profile,level:e.target.value})} maxLength={80}/></label>
          <label className="es-field">{t('学习目标')}<textarea value={profile.goal||''} onChange={e=>setProfile({...profile,goal:e.target.value})} maxLength={300} placeholder={t('例如：用英语主持每周例会')}/></label>
          <label className="es-field">{t('练习偏好')}<textarea value={profile.notes||''} onChange={e=>setProfile({...profile,notes:e.target.value})} maxLength={1000} placeholder={t('例如：请在我说完后纠正时态')}/></label>
          <button type="submit" className="es-btn es-primary">{t(busy==='profile'?'正在保存…':'保存学习档案')}</button>
        </fieldset></form><label className="es-switchrow"><span><b>{t('共享学习记忆')}</b><small>{t('开启后，普通 DSH 聊天与口语教练可使用学习档案、近期练习和生词来衔接学习。')}</small></span><input type="checkbox" role="switch" aria-label={t('共享学习记忆')} disabled={!ready||!!busy} aria-checked={shareDraft??!!memory.profile.share} checked={shareDraft??!!memory.profile.share} onChange={e=>toggleShare(e.target.checked)}/></label>
          <p className="es-help">{t('更改立即保存；进行中的语音练习不变，下次练习生效。')}</p><p className="es-chat-hint">{t('可在普通 DSH 聊天中问：「根据我的生词本，出三道复习题。」')}</p></section></div>}
    </div>}{pop&&compact&&<div className="es-sheet-backdrop" aria-hidden="true" onPointerDown={()=>dismiss()}/>}{pop&&<div className={'es-pop'+(compact?' es-pop-sheet':'')} ref={popEl} role="dialog" aria-modal={compact||undefined} aria-label={t('查词')} style={compact?undefined:(placement||{visibility:'hidden'})}>{compact&&<div className="es-sheet-handle" aria-hidden="true"/>}<div className="es-popheader"><div><span className="es-kicker">WORD LENS</span><h3 lang="en">{pop.word}</h3></div><div className="es-actions"><Btn icon="audio" variant="icononly" aria-label={t('系统朗读')} title={t('系统朗读')} onClick={()=>speak(pop.word)}/><Btn icon="close" variant="icononly" aria-label={t('关闭')} onClick={()=>dismiss(true)}/></div></div>
      {popExpand&&(popExpand.canPrev||popExpand.canNext||popExpand.canReset)&&<div className="es-phrase-expand">{popExpand.canPrev&&<button type="button" className="es-chip" disabled={pop.loading} aria-label={`${t('加前词')} ${popExpand.prevWord}`} onClick={()=>expandPop('prev')}>← +{popExpand.prevWord}</button>}{popExpand.canNext&&<button type="button" className="es-chip" disabled={pop.loading} aria-label={`${t('加后词')} ${popExpand.nextWord}`} onClick={()=>expandPop('next')}>+{popExpand.nextWord} →</button>}{popExpand.canReset&&<button type="button" className="es-textbutton" disabled={pop.loading} onClick={()=>expandPop('reset')}>{t('重置选词')}</button>}</div>}
      {pop.loading&&<progress className="es-progress" aria-label={t('查询中…')}/>} {pop.error&&<div className="es-poperror" role="alert">{pop.error} <button className="es-textbutton" type="button" onClick={()=>lookup(pop.action,pop.word,pop.sentence)}>{t('重试')}</button></div>}
      {pop.result&&<div className="es-definition"><div className="es-meta">{[pop.result.phonetic,pop.result.lemma&&pop.result.lemma!==pop.result.word?t('词元')+': '+pop.result.lemma:''].filter(Boolean).join(' · ')}</div><p>{pop.result.meaning||t('本地暂未收录。可以查询在线词典，或使用 AI 语境释义结合原句解释。')}</p>{pop.result.example&&<div className="es-example"><small>{t('例句')}</small><div lang="en">{pop.result.example}</div>{pop.result.translation&&<div className="es-help">{pop.result.translation}</div>}</div>}<span className="es-source">{pop.result.source}</span></div>}
      <div className="es-popactions"><Btn icon={saved?'check':'bookmark'} variant="soft" disabled={!ready||!!busy||saved||pop.loading||!pop.result} onClick={saveWord}>{t(saved?'已收藏':'收藏')}</Btn>{[['lookup','本地释义'],['online','在线词典'],['explain','AI 语境释义']].filter(([action])=>pop.action!==action||pop.error).map(([action,label])=><Btn variant="flat" key={action} disabled={!ready||pop.loading} onClick={()=>lookup(action,pop.word,pop.sentence)}>{t(label)}</Btn>)}</div><small className="es-disclosure">{t('在线查询只发送所选词语；AI 释义会将词语和原句发送给设置中选定的文本模型（默认跟随 DSH）。')}</small>
    </div>}</div>;
  }
  return {Page,Overlay};
}
