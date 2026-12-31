'use strict';
const { z } = require('zod');

const blank = () => ({ profile: { level: 'B1', goal: '', notes: '', share: true }, words: [], sessions: [] });
const MAX_BYTES = 8 * 1024 * 1024;
const text = n => z.string().trim().max(n);
const id = text(160).min(1);
const time = z.number().int().nonnegative();
const profile = z.object({ level: text(80), goal: text(300), notes: text(1000), share: z.boolean() }).strict();
const term = text(160).min(1).transform(s => s.toLowerCase().replace(/\s+/g, ' '));
const word = z.object({ word: term, lemma: text(160), meaning: text(2000), phonetic: text(160), sentence: text(4000), example: text(4000), translation: text(4000), at: time });
const webSearch = z.object({ count: z.number().int().positive(), sources: z.array(z.object({ title:text(160), url:text(2000).regex(/^https?:\/\//) })).max(6) });
const message = z.object({ id, role: z.enum(['assistant','user']), text: text(8000).min(1), webSearch:webSearch.optional() });
const session = z.object({ id, title: text(300).min(1), at: time, duration: time, messages: z.array(message) });
const store = z.object({ profile, words: z.array(word), sessions: z.array(session) });
const profilePatch = profile.partial();
const chatPatch = profile.omit({ share: true }).partial();
const bytes = v => Buffer.byteLength(JSON.stringify(v));
const clip = (s,n) => typeof s !== 'string' ? '' : s.length > n ? s.slice(0,n-1) + '…' : s;
const ByTime = (a,b) => b.at - a.at;
function parse(schema, input) {
  const checked = schema.safeParse(input);
  if (!checked.success) throw Error('学习档案格式不正确或字段过长，请检查后重试。');
  return checked.data;
}
function summary(s) {
  return { id:s.id, title:s.title, at:s.at, duration:s.duration, count:s.messages.length };
}

async function createMemory(ctx, dictionary) {
  const domain = await ctx.storageDomain.open({ name:'english_studio_memory', version:1, tables:{},
    global:{ schema:store, initial:blank() } });
  let tail = Promise.resolve();
  const run = fn => { const result = tail.then(fn); tail = result.then(()=>{},()=>{}); return result; };
  const listeners = new Set();
  ctx.effect(() => async () => { listeners.clear(); await tail; await domain.close(); });
  function requireShared(state) { if (!state.profile.share) throw Error('学习记忆共享已关闭；请在英语工作台设置中手动开启。'); }

  // Writes run in one queue, including the consent check for model-originated
  // actions. Never mutate the domain's live objects before durable publication.
  async function change(op, p, fromTool=false) {
    const state = domain.global.get();
    if (fromTool) requireShared(state);
    if (!p || typeof p !== 'object' || Array.isArray(p)) throw Error('学习档案参数无效。');
    const next = { ...state };
    if (op === 'profile') {
      const delta = parse(fromTool ? chatPatch : profilePatch, p);
      if (!Object.keys(delta).length) throw Error('请至少提供一个学习档案字段。');
      next.profile = { ...state.profile, ...delta };
    } else if (op === 'word') {
      const key = parse(term,p.word), prev = state.words.find(w => w.word === key);
      const item = parse(word, { lemma:key, meaning:'', phonetic:'', sentence:'', example:'', translation:'', ...prev, ...p, word:key, at:p.at ?? Date.now() });
      next.words = [item, ...state.words.filter(w => w.word !== key)].sort(ByTime);
    } else if (op === 'removeWord') {
      const key = parse(term,p.word); next.words = state.words.filter(w => w.word !== key);
    } else if (op === 'session') {
      const item = parse(session,p), prev = state.sessions.find(s => s.id === item.id);
      if (prev) {
        // Autosaves can overlap or contain just a rolling caption window. Keep
        // older caption ids in place and replace revisions of the same id.
        const lines = new Map(prev.messages.map(m => [m.id,m]));
        for (const m of item.messages) lines.set(m.id,m);
        item.messages = [...lines.values()]; item.at = prev.at; item.duration = Math.max(prev.duration,item.duration);
      }
      next.sessions = [item, ...state.sessions.filter(s => s.id !== item.id)].sort(ByTime);
    } else if (op === 'removeSession') {
      const key = parse(id,p.id); next.sessions = state.sessions.filter(s => s.id !== key);
    } else throw Error('不支持的学习档案操作。');
    // Revocation must work even when changing JSON `true` to `false` costs
    // one extra byte at the quota boundary.
    const revokeOnly = !fromTool && op === 'profile' && p.share === false && Object.keys(p).length === 1;
    const size = bytes(next);
    if (!revokeOnly && size > MAX_BYTES && size >= bytes(state)) throw Error('学习档案空间已满（8 MiB）。旧记录未删除，请先在工作台手动清理后重试。');
    await domain.global.set(next);
    for (const fn of [...listeners]) { try { fn(structuredClone(next)); } catch {} }
    return next;
  }

  async function search(query) {
    query = parse(text(150), query);
    if (!query) return [];
    const engine = ctx.get('sessionSearch');
    if (!engine) throw Error('当前 DSH 版本或配置未启用聊天历史检索，可直接输入想练习的话题。');
    const caps = engine.capabilities();
    const fields = ['title','prompt','response'].filter(f => caps.indexedFields.includes(f));
    const limit = Math.min(8, caps.maxLimit);
    if (!caps.enabled || !fields.length || limit < 1) throw Error('DSH 聊天历史检索当前不可用。');
    const found = await engine.search({ query, fields, scope:{ kind:'global' }, limit },
      { preferContentExcerpt:true, signal:AbortSignal.timeout(12000) });
    return found.items.filter(i => fields.includes(i.match?.field)).slice(0,limit)
      .map(i => ({ title:clip(i.title || '未命名聊天',120), snippet:clip(i.match.snippet,430) })).filter(i => i.snippet);
  }

  function prompt() {
    return run(() => {
      const { profile:p, words, sessions:[s] } = domain.global.get();
      if (!p.share) return '';
      const data = { level:p.level, goal:clip(p.goal,300), preferences:clip(p.notes,600),
        recentWords:words.slice(0,6).map(w => [clip(w.word,70),clip(w.meaning,90)]),
        lastPractice:s ? { topic:clip(s.title,160), durationSeconds:s.duration, lastTurns:s.messages.slice(-3).map(m => ({role:m.role,text:clip(m.text,250)})) } : null };
      return clip(JSON.stringify(data),4400);
    });
  }

  const actions = ['read','words','history','profile','plan'];
  const optString = description => ({type:'string',description});
  ctx.tools.register({ name:'english_studio_memory',
    description:'读取英语工作台的共享学习档案、生词或练习历史；按用户要求更新偏好或下次练习目标。不会搜索普通聊天，不改变共享开关。',
    parameters:{ type:'object', properties:{action:{type:'string',enum:actions},
      level:optString('profile：英语水平'), goal:optString('profile 或 plan：下次练习目标'), notes:optString('profile：纠错方式等学习偏好'),
      sessionId:optString('history：指定练习 ID 查看逐句记录，不指定则列练习'),
      offset:{type:'integer',description:'words/history：从 0 开始的分页位置'}, limit:{type:'integer',description:'每页 1–20 条，默认 8 条'} },
      required:['action'], additionalProperties:false },
    output:{ schema:{type:'object',properties:{text:{type:'string'},total:{type:'integer'},nextOffset:{type:'integer'}},required:['text','total','nextOffset'],additionalProperties:false},
      render:(_args,v) => [{ type:'text', text:v.text + (v.nextOffset >= 0 ? `\n下一页 offset=${v.nextOffset}（总计 ${v.total} 条）。` : '') }] },
    async execute(p) { return run(async () => {
      const state = domain.global.get(); requireShared(state);
      if (!p || !actions.includes(p.action) || Object.hasOwn(p,'share')) throw Error('不支持此操作；聊天工具不能改变共享设置。');
      const reply = (v,total=1,nextOffset=-1) => ({text:JSON.stringify(v),total,nextOffset});
      if (p.action === 'read') return reply({ profile:state.profile, recentWords:state.words.slice(0,8).map(w=>[w.word,clip(w.meaning,100)]),
        recentPractice:state.sessions.slice(0,4).map(summary), wordsTotal:state.words.length, sessionsTotal:state.sessions.length });
      if (p.action === 'profile' || p.action === 'plan') {
        const patch = Object.fromEntries(['level','goal','notes'].filter(k => typeof p[k] !== 'undefined').map(k => [k,p[k]]));
        if (p.action === 'plan' && (Object.keys(patch).length !== 1 || !('goal' in patch))) throw Error('请用 goal 指定下次练习目标。');
        return reply((await change('profile',patch,true)).profile);
      }
      const offset = parse(z.number().int().nonnegative(),p.offset ?? 0), limit = parse(z.number().int().min(1).max(20),p.limit ?? 8);
      let rows, project;
      if (p.action === 'words') { rows=state.words; project=w=>({word:w.word,meaning:clip(w.meaning,300),sentence:clip(w.sentence||w.example,300),at:w.at}); }
      else if (p.sessionId !== undefined) {
        const s=state.sessions.find(s => s.id === parse(id,p.sessionId)); if (!s) throw Error('未找到该练习记录。');
        rows=s.messages; project=m=>({id:m.id,role:m.role,text:clip(m.text,600)});
      } else { rows=state.sessions; project=summary; }
      return reply(rows.slice(offset,offset+limit).map(project),rows.length,offset+limit < rows.length ? offset+limit : -1);
    }); }
  });

  return { get:() => run(() => structuredClone(domain.global.get())),
    update:(op,p) => run(async () => structuredClone(await change(op,p))),
    subscribe(fn) { if (typeof fn !== 'function') return () => {}; listeners.add(fn); return () => listeners.delete(fn); },
    search, prompt };
}
module.exports = {createMemory};
