// Both halves publish this descriptor. The official Remote Gateway carries the
// duplex stream on the current page's authenticated mux (or native carrier).
// There is no URL discovery, cookie access, standalone server, or HTTP polling.
const NAME = 'englishStudioBridge';
const MAX_FRAME = 116 * 1024;
const MAX_IN_FLIGHT = 64;
const MAX_IN_FLIGHT_BYTES = 160 * 1024;
const encoder = new TextEncoder();
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);

function parseCall(frame) {
  if (!record(frame) || !Number.isSafeInteger(frame.id) || frame.id < 1 ||
      typeof frame.action !== 'string' || !/^[a-z][a-zA-Z0-9_.-]{0,63}$/.test(frame.action) ||
      !record(frame.payload) || Object.keys(frame).some(k => !['id', 'action', 'payload'].includes(k))) {
    throw Error('工作台请求格式不正确。');
  }
  if (encoder.encode(JSON.stringify(frame)).length > MAX_FRAME) throw Error('工作台请求过大。');
  return frame;
}

const callCodec = {mode: 'strict', typeSymbol: 'StudioCall', create: () => ({parse: parseCall})};
export const bridgeDescriptor = Object.freeze({
  id: `${NAME}/channel`, service: NAME, namespace: NAME, method: 'channel',
  invocation: {kind: 'direct'}, mode: 'stream', parameters: [],
  uplink: {codec: callCodec}, result: {mode: 'src-json'},
});
const contribution = {package: 'dsh-bundle-english-studio', descriptors: [bridgeDescriptor]};
const mounting = new WeakMap();

async function getChannel(ctx) {
  // Concurrent mounts (including React Strict Mode) share the same definition.
  // Its Cordis effect is owned by the Client plugin, not by an individual call.
  let promise = mounting.get(ctx);
  if (!promise) {
    promise = ctx.remote.$mount(contribution);
    mounting.set(ctx, promise);
    promise.catch(() => { if (mounting.get(ctx) === promise) mounting.delete(ctx); });
  }
  await promise;
  // DSH 0.4 uses colon-separated associated service keys (`remote:<name>`),
  // while DSH 0.3 (used by DSH Go's bundled engine) uses dotted keys (`remote.<name>`).
  const service = ctx.get(`remote:${NAME}`) || ctx.get(`remote.${NAME}`);
  if (!service) throw Error('DSH 未能挂载英语工作台通信服务。');
  return service.channel();
}

export async function connect(ctx, onEvent, onClose) {
  const stream = await getChannel(ctx);
  const pending = new Map();
  let sequence = 0, pendingBytes = 0, closed = false, ready = false;
  let resolveReady, rejectReady;
  const handshake = new Promise((resolve, reject) => { resolveReady = resolve; rejectReady = reject; });
  const readyTimer = setTimeout(() => finish(Error('工作台连接超时，请检查 DSH 主机。')), 15_000);
  const page = typeof window !== 'undefined' ? window : null;
  const leave = () => finish();
  page?.addEventListener('pagehide', leave);

  function finish(reason) {
    if (closed) return;
    closed = true;
    const error = reason instanceof Error ? reason : Error('工作台连接已关闭。');
    clearTimeout(readyTimer);
    page?.removeEventListener('pagehide', leave);
    stream.dispose(); // cancels this logical stream only, never the GUI socket
    if (!ready) rejectReady(error);
    for (const row of pending.values()) { clearTimeout(row.timer); row.reject?.(error); }
    pending.clear(); pendingBytes = 0;
    // A failed connect() is reported once through its rejected promise.
    if (ready) { try { onClose?.(reason); } catch {} }
  }

  function transmit(action, payload, resolve, reject) {
    if (!ready || closed) throw Error('工作台连接已关闭。');
    if (sequence >= Number.MAX_SAFE_INTEGER) throw Error('请重新打开工作台。');
    const id = ++sequence;
    // Normalize UI objects with omitted optional fields to exactly what the
    // wire transmits; never hold key/audio payloads in the acknowledgement table.
    const text = JSON.stringify({id, action, payload});
    const size = encoder.encode(text).length + 128;
    if (size > MAX_FRAME + 128) throw Error('工作台请求过大。');
    if (pending.size >= MAX_IN_FLIGHT || size + pendingBytes > MAX_IN_FLIGHT_BYTES) {
      throw Error('工作台连接积压，请稍后重试。');
    }
    const frame = parseCall(JSON.parse(text));
    const timer = setTimeout(() => finish(Error('工作台未收到主机确认，已断开连接。')), 90_000);
    pending.set(id, {size, timer, resolve, reject}); pendingBytes += size;
    try { stream.send(frame); }
    catch (error) { clearTimeout(timer); pending.delete(id); pendingBytes -= size; throw error; }
  }

  void (async () => {
    try {
      for await (const frame of stream) {
        if (closed) break;
        if (!ready) {
          if (frame?.type !== 'ready' || frame.version !== 1) throw Error('工作台主机协议不匹配。');
          clearTimeout(readyTimer); ready = true; resolveReady(); continue;
        }
        if (frame?.type === 'event') { onEvent?.(frame.value); continue; }
        if (frame?.type !== 'reply' || typeof frame.ok !== 'boolean' || !pending.has(frame.id)) {
          throw Error('工作台收到无法识别的主机消息。');
        }
        const row = pending.get(frame.id);
        pending.delete(frame.id); pendingBytes -= row.size; clearTimeout(row.timer);
        if (frame.ok) row.resolve?.(frame.value);
        else if (row.reject) row.reject(Error(frame.error || '工作台操作失败。'));
        else onEvent?.({type: 'error', text: frame.error || '工作台操作失败。'});
      }
      finish(Error('工作台与主机的连接已断开。'));
    } catch (error) { finish(error instanceof Error ? error : Error('工作台与主机的连接已断开。')); }
  })();
  await handshake;
  return {
    request(action, payload = {}) { return new Promise((resolve, reject) => transmit(action, payload, resolve, reject)); },
    send(action, payload = {}) { transmit(action, payload); },
    close: leave,
  };
}
