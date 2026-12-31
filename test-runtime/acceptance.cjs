'use strict';
// Run from a DSH terminal: node test-runtime/acceptance.cjs
// Nothing is installed. The short-lived Host serves RPC only, never the GUI.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');

function run() {
  const { DSH_NODE_EXECUTABLE: executable, DSH_INSTALL_DIR: install, PATH } = process.env;
  assert.ok(executable && install, 'Run in a DSH terminal with DSH_NODE_EXECUTABLE and DSH_INSTALL_DIR');
  const base = fs.realpathSync(os.tmpdir());
  const root = fs.mkdtempSync(path.join(base, 'dsh-english-acceptance-'));
  const marker = randomUUID(), proof = path.join(root, '.owned');
  fs.writeFileSync(proof, marker, { flag: 'wx', mode: 0o600 });
  const env = { PATH, TMPDIR: root, DSH_INSTALL_DIR: install };
  const source = path.resolve(__dirname, '..');
  try {
    if (process.argv[2] !== '--infra') {
      const rows = JSON.parse(execFileSync('npm', ['pack', source, '--offline', '--no-update-notifier', '--ignore-scripts', '--json',
        '--pack-destination', root, '--userconfig', path.join(root, 'user.npmrc'), '--globalconfig', path.join(root, 'global.npmrc'),
        '--cache', path.join(root, 'npm-cache')], { cwd: root, env, timeout: 25_000, encoding: 'utf8' }));
      assert.equal(rows.length, 1);
      const { filename, files } = rows[0];
      assert.equal(path.basename(filename), filename);
      const names = files.map(x => x.path);
      for (const entry of ['package.json', 'index.js', 'client.js', 'memory.cjs', 'live.cjs', 'bridge.cjs', 'src/transport.js',
        'data/ecdict-mini.json.gz', 'node_modules/ws/package.json', 'node_modules/zod/package.json']) {
        assert.ok(names.includes(entry), `Missing from npm tarball: ${entry}`);
      }
      assert.ok(!names.some(name => /(?:^|\/)\.env(?:\.|$)|\.credentials\.ya?ml$/i.test(name)));
      execFileSync('tar', ['-xzf', path.join(root, filename)], { cwd: root, env, timeout: 15_000 });
      console.log(`PACK ${filename}, ${names.length} files (${rows[0].size} bytes), offline resources and runtime dependencies present`);
    }
    execFileSync(executable, [__filename, '--isolated', process.argv[2] === '--infra' ? 'infra' : 'full'], {
      cwd: root, env: { ...env, ELECTRON_RUN_AS_NODE: '1' }, stdio: 'inherit', timeout: 40_000,
    });
  } finally {
    assert.equal(path.dirname(fs.realpathSync(root)), base);
    assert.equal(fs.readFileSync(proof, 'utf8'), marker);
    fs.rmSync(root, { recursive: true, force: true });
    console.log('CLEAN temporary archive, Host store, credential fixture, npm cache and peer removed');
  }
}

async function isolated() {
  const dir = process.cwd(), packageDir = path.join(dir, 'package');
  assert.ok(path.basename(dir).startsWith('dsh-english-acceptance-') && fs.existsSync(path.join(dir, '.owned')));
  const dsh = createRequire(path.join(process.env.DSH_INSTALL_DIR, 'package.json'));
  const lib = n => dsh(`@deepseek-ai/${n}`);
  const { Context } = lib('cordis');
  const h = new Context(), c = new Context(), fibers = [];
  const mount = async (ctx, plugin, config) => {
    if (typeof plugin === 'string') { const module = lib(plugin); plugin = module.default || module; }
    const handle = ctx.plugin(plugin, config); fibers.push(handle); await handle.await(); return handle;
  };
  const version = n => lib(n + '/package.json').version;
  console.log(`RUNTIME DSH ${version('dsh')}, Cordis ${version('cordis')}, Gateway ${version('dsh-api-gateway')}, Node ${process.version}`);
  const { Peer } = lib('dsh-client-connection');
  const { createLaunchEnvironmentSnapshot } = lib('dsh-launch-environment');
  h.provide('launchEnvironment', createLaunchEnvironmentSnapshot([]));
  let peer, channel;
  try {
    for (const name of ['dsh-session-data-persisted', 'dsh-session-projection', 'dsh-system-prompt', 'dsh-tools',
      'dsh-tool-registry-native', 'dsh-storage']) await mount(h, name);
    await mount(h, 'dsh-storage-json', { root: path.join(dir, 'storage') });
    await mount(h, 'dsh-storage-domain', { backend: 'json' });
    await mount(h, 'dsh-credentials-local', { path: path.join(dir, 'fixture-credentials.yaml'), watch: false });
    assert.equal((await h.credentials.describe('DASHSCOPE_API_KEY')).configured, false);
    // Seed exactly one made-up Chat message in a separate JSONL tree and query
    // it via the real SQLite index. No existing Session store is attached.
    await mount(h, 'dsh-session-store');
    await mount(h, 'dsh-session-persistence-jsonl', { root: path.join(dir, 'synthetic-chats'), compression: 'none' });
    const syntheticId = randomUUID();
    const data = await h.sessionData.create(lib('dsh-session').buildSessionHeader(syntheticId, { cwd: dir }));
    try {
      const chat = lib('dsh-session-store').Session.fromData(data, { mode: 'create' });
      chat.append('user/message', lib('dsh-llm').createUserMessage({ source: { kind: 'user' },
        content: [{ type: 'text', text: 'Discuss turmeric delivery at the synthetic rehearsal.' }] }), { surfaceOp: 'append' });
      await data.flush();
    } finally { await data.close(); }
    await mount(h, 'dsh-session-search-sqlite', { indexPath: ':memory:', warmup: false, queryWaitMs: 2000 });
    const phrase = 'turmeric delivery';
    const prior = await h.sessionSearch.searchSession({ sessionId: syntheticId, query: phrase, fields: ['prompt'], limit: 2 });
    assert.match(JSON.stringify(prior), /turmeric delivery/);
    for (const name of ['dsh-typert-registry', 'dsh-api-remote-access', 'dsh-client-connection']) await mount(h, name);
    await mount(h, 'dsh-host-webserver', { host: '127.0.0.1', port: 0 });
    await mount(h, 'dsh-api-gateway');
    peer = new Peer(h, { principal: { kind: 'owner' }, interactions: 'none' });
    const nonce = randomUUID();
    await mount(h, { name: 'test-owned-peer', inject: ['connection:authentication'], apply(ctx) {
      ctx.get('connection:authentication').register({ authenticate(req) {
        const key = req.headers['x-studio-test'] ?? req.headers.get?.('x-studio-test');
        return key === nonce ? peer : undefined;
      } });
    } });
    const origin = h.webServer.getOrigin();
    assert.equal(new URL(origin).hostname, '127.0.0.1');
    assert.equal((await fetch(origin + '/api')).status, 401);
    const WS = dsh('ws');
    let upgrades = 0;
    const opened = Promise.withResolvers();
    await mount(c, 'dsh-typert-registry/client');
    await mount(c, { name: 'test-connection', apply(ctx) {
      lib('dsh-client-connection/client').installConnection(ctx, { interactions: 'none', transport: {
        streamBaseUrl: origin + '/', createWebSocket(url) {
          assert.equal(url, origin.replace(/^http:/, 'ws:') + '/api/remote.mux');
          const ws = new WS(url, { headers: { 'x-studio-test': nonce, Origin: origin }, handshakeTimeout: 2000 });
          ws.once('open', () => { upgrades++; opened.resolve(); });
          ws.once('error', error => opened.reject(error));
          return ws;
        },
      } });
    } });
    await mount(c, 'dsh-api-gateway/client');
    await opened.promise;
    assert.ok(h.tools && h.storageDomain && c.remote && h.typertGateway);
    console.log('INFRA synthetic JSONL message found by SQLite; 401 without test identity; authenticated WebSocket /api/remote.mux open');
    if (process.argv[3] === 'infra') return;
    const packed = createRequire(path.join(packageDir, 'package.json'));
    const manifest = packed('dsh-bundle-english-studio/package.json');
    const entry = dsh('yaml').parse(fs.readFileSync(path.join(packageDir, manifest.dsh.bundle.patch), 'utf8'))[0].insert[0];
    assert.equal(entry.name, manifest.name);
    assert.equal(manifest.dsh.client.platform, 'web');
    const clientPath = packed.resolve(`${manifest.name}/client`);
    assert.equal(path.basename(clientPath), 'client.js');
    // Parse the shipped browser artifact, without inventing a page/DOM or calling React.
    const clientCode = fs.readFileSync(clientPath, 'utf8');
    new (require('node:vm').Script)(clientCode, { filename: clientPath });
    assert.ok(clientCode.includes('__ModuleLoader__.load') && clientCode.includes(manifest.name));
    const transport = await import(pathToFileURL(path.join(packageDir, 'src', 'transport.js')).href);
    await mount(h, 'cordis-plugin-loader', { baseUrl: pathToFileURL(path.join(packageDir, 'package.json')).href });
    const load = async () => {
      await h.loader.create(entry);
      await h.loader.await();
      const loaded = h.loader.resolve(entry.id);
      assert.ok(loaded?.moduleNamespace?.apply && loaded.fiber, 'packaged plugin export not loaded by Cordis Loader');
      await loaded.fiber.await(); // Loader.await settles imports; surface any activation error on the entry fiber itself.
      assert.equal(loaded.fiber.state, 2, `Entry pending: ${loaded.moduleNamespace.inject.filter(k => !loaded.ctx.get(k)).join(', ')}`);
    };
    await load();
    const blockOutbound = (url, method) => {
      const dest = new URL(url);
      if (dest.origin !== origin) throw Error(`Unexpected external ${method} call`);
    };
    const fetchLocal = globalThis.fetch;
    globalThis.fetch = (input, options) => {
      blockOutbound(input instanceof Request ? input.url : input, 'fetch');
      return fetchLocal(input, options);
    };
    const toolName = 'english_studio_memory';
    assert.ok(h.typert.local.get('englishStudioBridge/channel'), 'English Studio Host descriptor missing');
    assert.ok(h.tools.get(toolName), 'English Studio tool is not registered in the native root');
    let consumer;
    await mount(c, { name: 'test-consumer', inject: ['typert', 'remote'], apply(ctx) { consumer = ctx; } });
    channel = await transport.connect(consumer);
    const rpc = (action, payload) => channel.request(action, payload);
    const tool = async args => {
      const batch = await h.tools.execute({ calls: [{ type: 'tool-call', id: randomUUID(), name: toolName,
        arguments: JSON.stringify(args) }], signal: AbortSignal.timeout(3000) });
      assert.equal(batch.results.length, 1);
      return batch.results[0].result;
    };
    const initial = await rpc('init');
    assert.equal(initial.settings.hasKey, false); assert.deepEqual(initial.memory.words, []);
    assert.equal(initial.settings.webSearch, true);
    assert.equal(initial.settings.silenceDurationMs, 1300);
    const voices = await rpc('voices', { model: initial.settings.model, region: 'cn' });
    assert.equal(voices.source, 'builtin'); // outbound fetch is blocked by this isolated fixture
    assert.equal(voices.defaultVoice, 'Tina');
    assert.ok(voices.voices.some(voice => voice.id === 'Liora Mira'));
    await assert.rejects(rpc('start'), /API Key/); // cannot get as far as a provider connection
    const fakeKey = `TEST-MATERIAL-ONLY-${randomUUID()}`;
    const settingsResult = await rpc('settings', { key: fakeKey, region: 'sg', voice: 'Eliška' });
    assert.equal(settingsResult.hasKey, true);
    assert.equal(settingsResult.region, 'sg');
    assert.ok(!JSON.stringify(settingsResult).includes(fakeKey));
    assert.ok(!JSON.stringify(await rpc('init')).includes(fakeKey));
    assert.equal((await rpc('settings', { clearKey: true, webSearch: false, silenceDurationMs: 1900 })).hasKey, false);
    const selected = await rpc('lookup', { word: 'address', sentence: 'The parcel went to the wrong address.' });
    assert.match(selected.meaning, /地址/);
    assert.match((await rpc('lookup', { word: 'apple' })).meaning, /苹果/);
    assert.ok(!JSON.stringify(initial).includes(phrase));
    const hits = await rpc('search', { query: phrase });
    assert.ok(Array.isArray(hits) && hits.some(x => x.snippet.includes(phrase)), 'explicit search should find only the synthetic session');
    assert.ok(!JSON.stringify((await rpc('init')).memory).includes(phrase));
    console.log('PLUGIN packed Host initialized, strict Gateway connected; offline phrase/context + compressed ECDICT passed');
    await testMemory(rpc, tool, selected);
    channel.close(); channel = undefined;
    await h.loader.remove(entry.id);
    await h.loader.await();
    assert.equal(h.typert.local.get('englishStudioBridge/channel'), undefined);
    assert.equal(h.tools.get(toolName), undefined);
    await load();
    channel = await transport.connect(consumer);
    const restored = await rpc('init');
    assert.equal(restored.memory.profile.goal, 'Practice a synthetic follow-up');
    assert.equal(restored.settings.region, 'sg');
    assert.equal(restored.settings.voice, 'Eliška');
    assert.equal(restored.settings.hasKey, false);
    assert.equal(restored.settings.webSearch, false);
    assert.equal(restored.settings.silenceDurationMs, 1900);
    assert.equal(upgrades, 1);
    console.log('RELOAD native tool and RPC withdrawn, then re-mounted; saved profile re-opened on disk');
  } finally {
    channel?.close();
    await peer?.dispose();
    for (const handle of fibers.reverse()) await handle.dispose();
  }
}

async function testMemory(rpc, tool, selected) {
  // Exercised against the artifact, not against stubbed memory or a fake registry.
  await rpc('profile', { share: true, level: 'B1', notes: 'Correct my articles.', goal: 'Explain parcel delivery' });
  await rpc('word', { word: selected.word, meaning: selected.meaning, phonetic: selected.phonetic,
    sentence: 'The parcel went to the wrong address.', example: selected.example });
  const read = await tool({ action: 'read' });
  assert.equal(read.isError, false, JSON.stringify(read.error));
  assert.match(JSON.stringify(read.value), /address/);
  const goal = 'Practice a synthetic follow-up';
  const changed = await tool({ action: 'profile', goal });
  assert.equal(changed.isError, false, JSON.stringify(changed.error));
  assert.equal((await rpc('init')).memory.profile.goal, goal);
  const off = await rpc('profile', { share: false });
  assert.equal(off.profile.share, false); assert.equal(off.profile.goal, goal);
  assert.equal(off.profile.level, 'B1'); assert.equal(off.profile.notes, 'Correct my articles.');
  for (const args of [{ action: 'read' }, { action: 'profile', goal: 'MUST NOT WRITE' }]) {
    const blocked = await tool(args);
    assert.equal(blocked.isError, true, 'shared memory tool must refuse when sharing is off');
    assert.doesNotMatch(JSON.stringify(blocked), /synthetic follow-up|Correct my articles|address|parcel delivery/i);
    assert.match(JSON.stringify(blocked), /共享|shar/i, 'tool must explain the sharing boundary');
  }
  assert.deepEqual((await rpc('init')).memory, off);
  const on = await rpc('profile', { share: true });
  assert.equal(on.profile.share, true); assert.equal(on.profile.goal, goal);
  const resumed = await tool({ action: 'read' });
  assert.equal(resumed.isError, false); assert.match(JSON.stringify(resumed.value), /synthetic follow-up/);
  console.log('MEMORY UI word → native chat tool; tool goal → UI; share-only patches preserved goal/notes/level; denied read and write while off; resumed when on');
}

if (process.argv[2] === '--isolated') isolated().catch(error => { console.error(error); process.exitCode = 1; });
else run();
