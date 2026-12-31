'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { setupDshGo, buildStudioView, extractTerm, formatCopy } = require('../dshgo.cjs');
const dictionary = require('../dictionary.cjs');
const { createMemory } = require('../memory.cjs');

test('extractTerm handles words, short phrases, mixed Chinese-English sentences, and non-English input', () => {
  assert.deepEqual(extractTerm('figure out'), { word: 'figure out', sentence: 'figure out' });
  assert.equal(extractTerm('这句话里的 retention 是什么意思？').word, 'retention');
  assert.equal(extractTerm('Let’s figure out how to address the issue.').word, 'Let\'s');
  assert.equal(extractTerm('纯中文内容没有英文'), null);
  assert.equal(extractTerm(''), null);
});

test('setupDshGo stays dormant on Desktop DSH without dshGo service', () => {
  let ran = false;
  const ctx = { inject(deps, cb) { assert.deepEqual(deps, ['dshGo']); /* never fires on Desktop */ if (false) { ran = true; cb(); } } };
  setupDshGo(ctx, { memory: {}, settings: {}, dictionary });
  assert.equal(ran, false);
});

test('setupDshGo registers message actions and native studio panel with live memory sync and manual AI override', async () => {
  let stored = null;
  const explainCalls = [];
  const mockCtx = {
    effect() {},
    tools: { register() {} },
    get(name) {
      if (name === 'llm') return {
        async *stream(opts) {
          explainCalls.push(opts);
          yield { type: 'text-delta', index: 0, text: JSON.stringify({ lemma: 'address', phonetic: '/əˈdres/', meaning: '动词：回应、处理', example: 'We need to address this.', translation: '我们需要处理这件事。' }) };
          yield { type: 'finish', reason: { kind: 'stop' } };
        },
      };
    },
    storageDomain: {
      async open(spec) {
        stored = spec.global.initial;
        return { global: { get: () => stored, async set(v) { stored = spec.global.schema.parse(v); } }, async close() {} };
      },
    },
  };
  const memory = await createMemory(mockCtx, dictionary);
  await memory.update('session', { id: 's1', title: 'At work', at: 1700000000000, duration: 95, messages: [{ id: 'm1', role: 'assistant', text: 'How was your day?' }] });
  const settings = { get: async () => ({ explainProvider: 'codex', explainModel: 'gpt-6.3-astra', explainReasoningEffort: 'low' }) };

  const handlers = new Map();
  const panels = new Map();
  const dshGo = {
    on(id, fn) { handlers.set(id, fn); },
    panel(id, def) { panels.set(id, def); },
  };
  const hostCtx = {
    ...mockCtx,
    inject(deps, cb) {
      assert.deepEqual(deps, ['dshGo']);
      cb({ dshGo, get: k => (k === 'dshGo' ? dshGo : mockCtx.get(k)), effect() {} });
    },
  };

  setupDshGo(hostCtx, { memory, settings, dictionary });
  assert.ok(handlers.has('lookup-word'));
  assert.ok(handlers.has('ai-explain'));
  assert.ok(panels.has('studio'));

  const v2 = buildStudioView({}, { locale: 'zh-CN', components: ['tabs', 'form', 'textField', 'toggle'] });
  assert.equal(v2.v, 2);
  const v1 = buildStudioView({}, { locale: 'en-US', components: ['stack', 'row', 'text'] });
  assert.equal(v1.v, 1);

  const studio = panels.get('studio');
  const pushed = [];
  const stopFeed = studio.data({}, data => pushed.push(data), { locale: 'zh-CN' });
  await new Promise(r => setImmediate(r));
  assert.equal(pushed.at(-1).stats.sessions, 1);

  const lookupRes = await handlers.get('lookup-word')({ message: 'figure out' }, { locale: 'zh-CN' });
  assert.equal(lookupRes.open, 'panel:studio');
  assert.match(lookupRes.toast, /figure out/);

  const saveRes = await studio.actions['save-current']({}, { locale: 'zh-CN' });
  assert.match(saveRes.toast, /生词本/);
  assert.equal((await memory.get()).words.length, 1);

  const aiPending = handlers.get('ai-explain')({ message: 'Please address this.' }, { locale: 'zh-CN' });
  assert.ok(aiPending.pending);
  const ac = new AbortController();
  const aiRes = await aiPending.result(ac.signal);
  assert.equal(explainCalls[0].provider, 'codex');
  assert.equal(explainCalls[0].model, 'gpt-6.3-astra');
  assert.equal(explainCalls[0].reasoningEffort, 'low');
  assert.match(aiRes.copy, /AI · codex \/ gpt-6\.3-astra/);

  const profRes = await studio.actions['save-profile']({}, { locale: 'zh-CN', value: { values: { 'data.profile.level': 'C1', 'data.profile.goal': 'Pitch ideas', 'data.profile.notes': 'Short feedback', 'data.profile.share': false } } });
  assert.match(profRes.toast, /学习档案/);
  assert.equal((await memory.get()).profile.level, 'C1');
  assert.equal((await memory.get()).profile.share, false);

  const copyText = formatCopy({ word: 'address', phonetic: '/əˈdres/', meaning: '处理' }, false);
  assert.match(copyText, /address/);
  stopFeed();
});
