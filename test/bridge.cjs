'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const {join} = require('node:path');
const {execFileSync} = require('node:child_process');
const {setupBridge} = require('../bridge.cjs');

const tick = () => new Promise(resolve => setImmediate(resolve));
const requireHost = process.env.DSH_INSTALL_DIR && createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'));

test('strict frame validation rejects invalid actions, payloads, and wire-supplied authority', async () => {
  const {bridgeDescriptor} = await import('../src/transport.js');
  const schema = bridgeDescriptor.uplink.codec.create();
  const call = {action: 'audio', id: 1, payload: {data: 'xyz'}};
  assert.deepEqual(schema.parse(call), call);
  for (const frame of [{...call, id: -1}, {...call, action: ''}, {...call, payload: []},
    {...call, principal: {kind: 'owner'}}, {...call, payload: {data: 'x'.repeat(120_000)}}]) {
    assert.throws(() => schema.parse(frame));
  }
});

// Exercise the same installed registry, Host invocation receiver rebinding,
// duplex Gateway, Client mount and admission semantics as the desktop GUI.
// The only fixture is the physical carrier; neither secrets nor a port are used.
test('installed DSH: duplex, request isolation, owner gate, pending-call cancellation and unload', {
  skip: !requireHost ? 'Requires a DSH installation (DSH_INSTALL_DIR)' : false,
  timeout: 15_000,
}, async () => {
  if (process.env.DSH_INSTALL_DIR.includes('app.asar') && !process.versions.electron) {
    const stdout = execFileSync(process.env.DSH_NODE_EXECUTABLE, ['--test-reporter=tap', __filename], {
      env: {...process.env, ELECTRON_RUN_AS_NODE: '1', NODE_TEST_CONTEXT: undefined}, timeout: 18_000,
    }).toString();
    assert.match(stdout, /\bfail 0\b/);
    return;
  }
  const {Context} = requireHost('@deepseek-ai/cordis');
  const h = new Context(), c = new Context();
  const {connect} = await import('../src/transport.js');
  const peers = new Map();
  let opened = 0, closed = 0, callCount = 0;
  let principal = {kind: 'owner'};
  let peerLifetime = new AbortController();
  const fiber = h.plugin(requireHost('@deepseek-ai/dsh-typert-registry').default); await fiber;
  h.provide('remoteAccess', {decide: () => ({kind: 'allow'})}); // even an explicit method grant cannot override owner-only
  await h.plugin(requireHost('@deepseek-ai/dsh-api-gateway').default);
  const studio = h.plugin({name: 'studio', inject: ['typert', 'typertGateway'], apply: ctx =>
    setupBridge(ctx, ({emit, onClose}) => {
      const id = ++opened;
      let unblock;
      onClose(() => { closed++; unblock?.(); });
      return async (action, payload) => {
        callCount++;
        if (action === 'wait') await new Promise(resolve => { unblock = resolve; });
        if (action === 'fail') throw Error('operation failed');
        emit({action, id}); return {payload, id};
      };
    })});
  await studio;

  await c.plugin(requireHost('@deepseek-ai/dsh-typert-registry/client'));
  const rpc = {
    call() { throw Error('Unexpected unary call; all traffic must stay on the duplex channel'); },
    open(channel, endpoint, payload, signal, uplink) {
      assert.equal(channel, '/api');
      const peer = {id: 'same-owner-peer', principal, signal: peerLifetime.signal};
      peers.set(signal, peer);
      return {async *[Symbol.asyncIterator]() {
        yield* await h.typertGateway.wireStream.open(endpoint, payload, uplink, peer, signal);
      }};
    },
  };
  await c.plugin({name: 'fixture-connection', apply(ctx) {
    requireHost('@deepseek-ai/dsh-client-connection/client').installConnection(ctx, {interactions: 'none', transport: {rpc}});
  }});
  await c.plugin(requireHost('@deepseek-ai/dsh-api-gateway/client'));
  let client;
  await c.plugin({name: 'studio-client', inject: ['typert', 'remote'], apply(ctx) { client = ctx; }});

  const events = [], aClosed = [], bClosed = [];
  const [a, b] = await Promise.all([connect(client, e => events.push(e), e => aClosed.push(e)),
    connect(client, () => {}, e => bClosed.push(e))]);
  assert.equal(opened, 2);
  const one = await a.request('echo', {x: 42});
  const two = await b.request('echo', {x: 43});
  assert.notEqual(one.id, two.id);
  assert.deepEqual(events, [{action:'echo', id:one.id}]);
  assert.deepEqual(one.payload, {x:42});
  const wait = a.request('wait');
  a.send('audio', {data:'ab=='});
  await a.request('echo'); // a slow request must not block the audio path
  assert.equal(events.some(e => e.action === 'audio'), true);
  await assert.rejects(a.request('fail'), /operation failed/);
  const rejected = assert.rejects(wait, /连接已关闭/);
  a.close(); a.close(); await rejected; await tick();
  assert.deepEqual(aClosed, [undefined]); assert.equal(closed, 1);
  assert.throws(() => a.send('audio'), /连接已关闭/);
  assert.equal(peers.size, 2);

  principal = {kind: 'guest'};
  await assert.rejects(connect(client), /所有者/);
  assert.equal(opened, 2);
  principal = {kind: 'owner'};
  peerLifetime.abort(); await tick();
  assert.equal(closed, 2); assert.equal(bClosed.length, 1);
  assert.ok(bClosed[0] instanceof Error);
  await assert.rejects(connect(client), /disposed|abort/i);
  assert.equal(opened, 2); assert.ok(callCount >= 6);
  // Reloading the host bundle ends still-open streams, not the global GUI carrier.
  peerLifetime = new AbortController();
  const unload = [];
  const d = await connect(client, () => {}, e => unload.push(e));
  const outstanding = d.request('wait');
  const unloaded = assert.rejects(outstanding, /断开/);
  await tick();
  await studio.dispose();
  await unloaded;
  assert.equal(closed, 3); assert.equal(unload.length, 1);
  assert.equal(h.typert.local.get('englishStudioBridge/channel'), undefined);
});

test('client transport falls back to DSH 0.3 dotted remote key when colon key is absent', async () => {
  const {connect} = await import('../src/transport.js');
  let disposed = 0;
  const fakeService = {
    channel() {
      let resolveNext;
      const frames = [{type: 'ready', version: 1}];
      return {
        send(frame) { frames.push({type: 'reply', id: frame.id, ok: true, value: {echo: frame.action}}); resolveNext?.(); },
        dispose() { disposed++; resolveNext?.(); },
        async *[Symbol.asyncIterator]() {
          while (!disposed) {
            if (frames.length) { yield frames.shift(); continue; }
            await new Promise(r => { resolveNext = r; });
          }
        },
      };
    },
  };
  const ctx03 = {
    remote: { async $mount() {} },
    get(key) { return key === 'remote.englishStudioBridge' ? fakeService : undefined; },
  };
  const ch = await connect(ctx03);
  assert.deepEqual(await ch.request('init'), {echo: 'init'});
  ch.close();
  assert.equal(disposed, 1);
});
