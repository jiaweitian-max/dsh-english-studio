'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');

function safeRealpath(target) {
  if (typeof target !== 'string' || !target) return '';
  try { return fs.realpathSync(target); } catch { return ''; }
}

// Local bundles can be symlinked outside DSH's node_modules. Use the active
// installation's peer rather than vendoring a second Cordis/Typert runtime.
function hostProtocol() {
  const pkg = '@deepseek-ai/dsh-typert-protocol';
  const entryArg = typeof process.argv[1] === 'string' && process.argv[1] && process.argv[1] !== '-' ? path.resolve(process.argv[1]) : '';
  const mainFile = require.main?.filename || '';
  const rawAnchors = [
    process.env.DSH_INSTALL_DIR && path.join(process.env.DSH_INSTALL_DIR, 'package.json'),
    // Packaged desktop builds may be laid out as Resources/app/dsh/... or
    // Resources/app.asar/dsh/... depending on the DSH release.
    process.resourcesPath && path.join(process.resourcesPath, 'app', 'dsh', 'package.json'),
    process.resourcesPath && path.join(process.resourcesPath, 'app.asar', 'dsh', 'package.json'),
    // Standalone CLI and DSH Go runtimes (Android PRoot/direct, iOS NodeMobile, Linux/macOS CLI).
    safeRealpath(entryArg),
    entryArg,
    safeRealpath(mainFile),
    mainFile,
    process.env.DSH_PROFILE_DIR && path.join(process.env.DSH_PROFILE_DIR, 'package.json'),
    '/opt/dsh-go/dsh/package.json',
    '/opt/dsh-app/dsh/package.json',
    __filename,
  ];
  const seen = new Set();
  for (const filename of rawAnchors) {
    if (typeof filename !== 'string' || !path.isAbsolute(filename) || seen.has(filename)) continue;
    seen.add(filename);
    const loader = createRequire(filename);
    let entry;
    try { entry = loader.resolve(pkg); } catch (e) { if (e.code === 'MODULE_NOT_FOUND') continue; throw e; }
    return loader(entry);
  }
  throw Error('English Studio requires the DSH host Typert protocol.');
}

function wireError(error) {
  // Do not serialize error objects, causes, stacks, request headers or payloads.
  const text = error instanceof Error ? error.message : '工作台操作失败。';
  return text.replace(/\b(?:sk-[A-Za-z0-9_-]{8,}|Bearer\s+[^\s,;]+)/gi, '[redacted]').slice(0, 480);
}

// Invoked only from a call-derived Context supplied by the Gateway. Every
// stream has its own dispatcher, pending calls and audio session, even when
// two tabs share the same DSH Peer. No identity is accepted from the wire.
function channel(inv, onConnect, lifetime) {
  if (inv?.peer?.principal?.kind !== 'owner' || !inv.signal || !inv.peer.signal ||
      inv.signal.aborted || inv.peer.signal.aborted || lifetime.stopped) {
    throw Error('只有已通过 DSH 身份验证的所有者可以打开英语工作台。');
  }
  if (lifetime.sessions.size >= 32) throw Error('工作台连接过多，请关闭闲置页面。');

  return (async function* () {
    if (inv.signal.aborted || inv.peer.signal.aborted || lifetime.stopped) return;
    const maxBytes = 16 * 1024 * 1024, queue = [], hooks = new Set();
    let bytes = 0, wake, ended = false, failure, cleanup = Promise.resolve();
    let source, lastId = 0, running = 0;
    const notify = () => { const fn = wake; wake = undefined; fn?.(); };
    function stop(error) {
      if (ended) return cleanup;
      ended = true; failure = error;
      queue.length = 0; bytes = 0; notify();
      inv.signal.removeEventListener('abort', abort); inv.peer.signal.removeEventListener('abort', abort);
      const work = [...hooks]; hooks.clear();
      // Start cleanup immediately (e.g. close the microphone provider socket).
      cleanup = Promise.allSettled(work.map(fn => { try { return fn(); } catch { return undefined; } }))
        .then(() => { lifetime.sessions.delete(stop); });
      if (source?.return) void Promise.resolve().then(() => source.return()).catch(() => {});
      return cleanup;
    }
    const abort = () => { void stop(); };
    function write(value) {
      if (ended) return;
      try {
        const size = Buffer.byteLength(JSON.stringify(value));
        if (queue.length >= 512 || size + bytes > maxBytes) throw Error('工作台下行消息过多，请重新连接。');
        queue.push({value, size}); bytes += size; notify();
      } catch (e) { void stop(e); }
    }

    lifetime.sessions.add(stop);
    inv.signal.addEventListener('abort', abort, {once: true}); inv.peer.signal.addEventListener('abort', abort, {once: true});
    try {
      const dispatch = onConnect({
        emit(event) { write({type: 'event', value: event}); },
        onClose(fn) { if (typeof fn !== 'function') throw TypeError('onClose expects a function'); hooks.add(fn); },
      });
      if (typeof dispatch !== 'function') throw TypeError('onConnect must return an action handler');
      source = inv.uplink()[Symbol.asyncIterator]();
      // Invoke in arrival order, allow different actions to settle independently:
      // a slow dictionary lookup must not block realtime uplink or interrupt.
      void (async () => {
        try {
          while (!ended) {
            const {done, value: call} = await source.next();
            if (ended || done) break;
            if (call.id <= lastId || running >= 64) throw Error('工作台请求顺序异常或积压过多。');
            lastId = call.id; running++;
            void (async () => {
              try { const result = await dispatch(call.action, call.payload);
                write({type: 'reply', id: call.id, ok: true, value: result ?? null}); }
              catch (error) { write({type: 'reply', id: call.id, ok: false, error: wireError(error)}); }
              finally { running--; }
            })();
          }
          void stop();
        } catch (error) { void stop(error); }
      })();
      yield {type: 'ready', version: 1};
      while (!ended) {
        if (!queue.length) { await new Promise(resolve => { wake = resolve; }); continue; }
        const item = queue.shift(); bytes -= item.size; yield item.value;
      }
      if (failure) throw failure;
    } finally { await stop(); }
  })();
}

async function setupBridge(ctx, onConnect) {
  if (typeof onConnect !== 'function') throw TypeError('onConnect is required');
  const {TypertRemoteService} = hostProtocol();
  const {bridgeDescriptor: descriptor} = await import('./src/transport.js');
  const lifetime = {stopped: false, sessions: new Set()};
  class StudioRemote extends TypertRemoteService {
    channel() { return channel(this.ctx.invocation, onConnect, lifetime); }
  }
  new StudioRemote(ctx, descriptor.service);
  ctx.typert.register({package: 'dsh-bundle-english-studio', face: 'host',
    schemas: [], model: {services: [], events: [], objects: []}, invocations: [descriptor]});
  ctx.effect(() => async () => {
    lifetime.stopped = true;
    await Promise.allSettled([...lifetime.sessions].map(stop => stop()));
  }, 'english-studio: close native streams');
}

module.exports = {setupBridge, hostProtocol};
