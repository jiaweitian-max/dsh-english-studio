'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeSettings, makeStudioController, validateSettings, DEFAULTS } = require('../studio.cjs');

function fixture() {
  const keys = new Map(), env = new Map(), prefsMap = new Map();
  let pref = { ...DEFAULTS };
  const creds = {
    readRecord: async r => keys.get(r) ? { kind: 'api-key', key: keys.get(r) } : undefined,
    describeRecord: async r => ({ configured: keys.has(r) }),
    describe: async e => ({ configured: env.has(e) }),
    resolve: async e => env.get(e) ? { value: env.get(e) } : undefined,
    modifyRecord: async (r, fn) => { const rec = await fn(keys.get(r) ? { key: keys.get(r) } : undefined); keys.set(r, rec.key); },
    deleteRecord: async r => keys.delete(r),
  };
  const settings = makeSettings(creds, { get: () => pref, set: async x => { pref = x; } });
  const calls = { dash: [], hy: [] };
  const makeStub = bucket => options => { bucket.push(options); return { audio() {}, text() {}, interrupt() {}, close() {} }; };
  const c = makeStudioController({
    ctx: {}, settings,
    memory: { get: async () => ({}), update: async () => ({}), prompt: async () => 'Learning goal: travel', search: async () => [] },
    dictionary: {},
    createLive: makeStub(calls.dash),
    createHyLive: makeStub(calls.hy),
  })({ emit() {}, onClose() {} });
  return { settings, c, keys, env, calls, getPref: () => pref };
}

test('bailian and tokenhub keys live in separate slots and never leak or clobber each other', async () => {
  const f = fixture();
  await f.settings.set({ provider: 'dashscope', key: 'bailian-secret-1' });
  assert.equal((await f.settings.get()).hasKey, true);

  await f.settings.set({ provider: 'tokenhub', key: 'tokenhub-secret-2' });
  assert.equal((await f.settings.get()).provider, 'tokenhub');
  assert.equal((await f.settings.get()).hasKey, true);
  assert.equal(f.keys.get('english-studio/dashscope'), 'bailian-secret-1', 'bailian key preserved');

  await f.settings.set({ clearKey: true }); // clears only current (tokenhub)
  assert.equal((await f.settings.get()).hasKey, false);
  await f.settings.set({ provider: 'dashscope' });
  assert.equal((await f.settings.get()).hasKey, true);
  assert.equal(await f.settings.secret(), 'bailian-secret-1');

  // Public payloads must never contain keys.
  const pub = JSON.stringify(await f.c('init')) + JSON.stringify(await f.settings.get());
  assert.ok(!pub.includes('bailian-secret-1'));
});

test('provider routing: tokenhub launches hy driver with options; dashscope still uses live.cjs createLive', async () => {
  const f = fixture();
  await assert.rejects(f.c('start'), /百炼.*API Key/);
  await f.settings.set({ provider: 'tokenhub', hyVad: 'server_duplex_vad', hySpeculation: false, hySearch: false });
  await assert.rejects(f.c('start'), /TokenHub.*API Key/);
  await f.settings.set({ key: 'hy-key', hySpeculation: true, hySearch: false });
  await f.c('start', { topic: 'Job interview' });
  assert.equal(f.calls.hy.length, 1); assert.equal(f.calls.dash.length, 0);
  assert.equal(f.calls.hy[0].key, 'hy-key');
  assert.equal(f.calls.hy[0].speculation, 'on');
  assert.equal(f.calls.hy[0].vad, 'server_duplex_vad');
  assert.equal(f.calls.hy[0].webSearch, false);
  assert.match(f.calls.hy[0].instructions, /Job interview/);
  await assert.rejects(f.c('settings', { provider: 'dashscope' }), /请结束当前练习/);
  await f.c('stop');

  await f.settings.set({ provider: 'dashscope' });
  assert.equal((await f.c('init')).settings.hasKey, false, 'bailian key still empty');
  await f.settings.set({ key: 'bailian-key' });
  await f.c('start');
  assert.equal(f.calls.dash.length, 1);
  assert.equal(f.calls.dash[0].key, 'bailian-key');
  await f.c('stop');
  assert.equal(f.getPref().model, DEFAULTS.model);
});

test('legacy preferences without hy fields default to dashscope with safe off switches', async () => {
  const { provider, hyVad, hySpeculation, hySearch, ...legacy } = DEFAULTS;
  let saved = legacy;
  const creds = {
    readRecord: async () => undefined,
    describeRecord: async () => ({ configured: false }),
    describe: async () => ({ configured: false }),
    resolve: async () => undefined,
    modifyRecord: async () => {},
    deleteRecord: async () => {},
  };
  const store = { get: () => saved, set: async x => { saved = x; } };
  const settings = makeSettings(creds, store);
  const s = await settings.get();
  assert.equal(s.provider, 'dashscope');
  assert.equal(s.hySpeculation, false);
  assert.equal(s.hyVad, 'server_duplex_vad');
  assert.equal(s.hySearch, false);
  assert.throws(() => validateSettings({ provider: 'unknown' }));
  assert.throws(() => validateSettings({ hySpeculation: 'off' }));
});
