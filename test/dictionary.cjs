'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lookup, online, explain } = require('../dictionary.cjs');

const fields = ['word', 'lemma', 'phonetic', 'meaning', 'example', 'translation', 'source'];
function checkShape(value) {
  assert.deepEqual(Object.keys(value).sort(), [...fields].sort());
  for (const key of fields) assert.equal(typeof value[key], 'string', key);
}

test('six demo terms and inflected phrases have complete offline bilingual examples', async t => {
  const net = t.mock.method(global, 'fetch', () => { throw Error('unexpected network call'); });
  for (const [word, lemma] of [['“Address,”', 'address'], ['FIGURING   OUT', 'figure out'], ['retention', 'retention'], ['caught up', 'catch up'], ['pitches', 'pitch'], ['routine', 'routine']]) {
    const result = await lookup(word); checkShape(result);
    assert.equal(result.lemma, lemma);
    for (const key of fields) assert.ok(result[key].trim(), `${word}: ${key}`);
  }
  const address = await lookup('address', 'The parcel went to the wrong address.');
  assert.match(address.meaning, /地址/);
  const issue = await lookup('issue', 'Let’s figure out how to address the issue.');
  assert.match(issue.meaning, /问题/); assert.ok(issue.translation);
  assert.match((await lookup('pitch', 'She sang the note at a lower pitch.')).meaning, /音高/);
  assert.equal(net.mock.callCount(), 0);
});

test('real ECDICT data, lemma mapping, context and misses never require a connection', async t => {
  const net = t.mock.method(global, 'fetch', () => { throw Error('unexpected network call'); });
  const result = await lookup('apple', 'I ate an apple.'); checkShape(result);
  assert.match(result.meaning, /苹果/); assert.match(result.source, /ECDICT/); assert.equal(result.example, 'I ate an apple.');
  assert.equal((await lookup('walked')).lemma, 'walk');
  const miss = await lookup('frabbitzebra'); checkShape(miss); assert.equal(miss.meaning, '');
  checkShape(await lookup('constructor'));
  assert.equal(net.mock.callCount(), 0);
});

test('invalid selections never cause online requests', async t => {
  const net = t.mock.method(global, 'fetch', () => { throw Error('unexpected network call'); });
  for (const word of [undefined, '*', 'test/path', 'hello123', '这是word', 'x'.repeat(101)]) await assert.rejects(online(word), /请选择/);
  assert.equal(net.mock.callCount(), 0);
});

test('online sends only the selected phrase and uses a definition with a matching example', async t => {
  t.mock.method(global, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.dictionaryapi.dev/api/v2/entries/en/figure%20out');
    assert.ok(options.signal); assert.equal(options.body, undefined);
    return { ok: true, status: 200, json: async () => [{ word: 'figure out', phonetics: [{ text: '/test/' }], meanings: [
      { partOfSpeech: 'verb', definitions: [{ definition: 'To calculate.' }, { definition: 'To understand.', example: 'I figured it out.' }] }
    ], license: { name: 'CC BY-SA 3.0' } }] };
  });
  const result = await online('Figure out', 'never send this private context'); checkShape(result);
  assert.match(result.meaning, /understand/); assert.equal(result.translation, ''); assert.equal(result.example, 'I figured it out.'); assert.match(result.source, /CC BY-SA/);
});

test('online reports no-entry, throttling, bad data and networking errors in Chinese', async t => {
  const net = t.mock.method(global, 'fetch', async () => ({ ok: false, status: 404 }));
  await assert.rejects(online('miss'), /未收录/);
  net.mock.mockImplementation(async () => ({ ok: false, status: 429 })); await assert.rejects(online('miss'), /暂不可用.*429/);
  net.mock.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({}) })); await assert.rejects(online('miss'), /没有返回/);
  net.mock.mockImplementation(async () => { throw Error('fetch failed'); }); await assert.rejects(online('miss'), /连接失败/);
});

function ctx(stream) {
  const services = { agentDefaultModel: { currentSelection() { return { provider: 'provider-1', model: 'model-1', reasoningEffort: 'low' }; } }, llm: { stream } };
  return { get: k => services[k] };
}
test('AI routes to default model; reads only visible blocks and preserves the lookup schema', async () => {
  const context = 'Please address my concern.';
  const data = { lemma: 'address', phonetic: '/əˈdres/', meaning: '动词：回应', example: context, translation: '请回应我的顾虑。', source: 'not trusted' };
  const text = '```json\n' + JSON.stringify(data) + '\n```';
  const host = ctx(async function* (opts) {
    assert.deepEqual([opts.provider, opts.model, opts.reasoningEffort], ['provider-1', 'model-1', 'low']);
    assert.deepEqual(JSON.parse(opts.messages[0].content[0].text), { word: 'address', sentence: context });
    assert.equal(opts.messages[0].role, 'user'); assert.ok(opts.signal); assert.ok(opts.system);
    yield { type: 'reasoning-delta', index: 0, text: '(not part of the visible response)' };
    yield { type: 'text-delta', index: 1, text: text.slice(0, 12) }; yield { type: 'text-delta', index: 1, text: text.slice(12) };
    yield { type: 'block-end', index: 1, block: { type: 'text', text } }; yield { type: 'finish', reason: { kind: 'stop' } };
  });
  const result = await explain(host, 'address', context); checkShape(result);
  assert.equal(result.meaning, data.meaning); assert.equal(result.source, 'AI · provider-1 / model-1'); assert.equal(result.translation, data.translation);
});

test('manual AI model override takes precedence and is shown in the source', async () => {
  const data = { lemma: 'address', phonetic: '', meaning: '动词：处理', example: '', translation: '' };
  const seen = [];
  const host = ctx(async function* (opts) {
    seen.push(opts);
    yield { type: 'text-delta', index: 0, text: JSON.stringify(data) };
    yield { type: 'finish', reason: { kind: 'stop' } };
  });
  const result = await explain(host, 'address', 'Please address this.', { provider: 'provider-2', model: 'model-2', reasoningEffort: 'high' });
  assert.deepEqual([seen[0].provider, seen[0].model, seen[0].reasoningEffort], ['provider-2', 'model-2', 'high']);
  assert.equal(result.source, 'AI · provider-2 / model-2');
  await explain(host, 'address', '', { provider: 'provider-2', model: 'model-2' });
  assert.equal(seen[1].reasoningEffort, undefined);
  await assert.rejects(explain(host, 'address', '', { provider: 'provider-2' }), /不完整/);
  await assert.rejects(explain(host, 'address', '', { reasoningEffort: 'high' }), /不完整/);
  const manualOnly = { get: k => k === 'llm' ? { stream: async function* () { yield { type: 'text-delta', index: 0, text: JSON.stringify(data) }; } } : undefined };
  const fallback = await explain(manualOnly, 'address', '', { provider: 'provider-2', model: 'model-2' });
  assert.equal(fallback.source, 'AI · provider-2 / model-2');
  await assert.rejects(explain({ get: () => undefined }, 'address', '', { provider: 'provider-2', model: 'model-2' }), /所选 AI 释义模型不可用/);
});

test('AI fails explicitly for missing default model, invalid fields and provider errors', async () => {
  await assert.rejects(explain({ get: () => undefined }, 'address', ''), /默认模型不可用/);
  for (const text of ['not-json', '{}', '{"meaning":42}']) {
    const host = ctx(async function* () { yield { type: 'text-delta', index: 0, text }; });
    await assert.rejects(explain(host, 'address'), /有效的词典释义/);
  }
  const host = ctx(async function* () { yield { type: 'finish', reason: { kind: 'error', failure: { message: 'private details' } } }; });
  await assert.rejects(explain(host, 'address'), /释义未能完成/);
  const ac = new AbortController(); ac.abort();
  await assert.rejects(explain(host, 'address', '', null, ac.signal), /已取消或超时/);
});
