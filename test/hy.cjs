'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createHyLive, hyEndpoint, estimateHyUsage } = require('../hy.cjs');

function mockSocket() {
  const sockets = [];
  class Mock extends EventEmitter {
    constructor(url, opts) {
      super();
      this.url = url; this.opts = opts; this.readyState = 1; this.frames = []; this.pings = 0; this.bufferedAmount = 0;
      sockets.push(this);
    }
    send(s) { this.frames.push(JSON.parse(s)); }
    ping() { this.pings++; }
    close() { this.readyState = 3; }
    terminate() { this.readyState = 3; }
  }
  return { Mock, sockets, push: (sock, ev) => sock.emit('message', Buffer.from(JSON.stringify(ev))) };
}

function start(opts = {}) {
  const m = mockSocket(), events = [];
  const ctl = createHyLive({ key: 'sk-hy-secret-test', instructions: 'Teach English', ...opts, emit: e => events.push(e) }, m.Mock);
  const sock = m.sockets[0];
  const push = ev => m.push(sock, ev);
  return { ctl, sock, events, push, types: () => sock.frames.map(f => f.type) };
}

test('hyEndpoint excludes query api_key and keeps speculation=off by default', () => {
  const u = hyEndpoint({ key: 'sk-a+b/c=' });
  assert.ok(u.startsWith('wss://tokenhub.tencentmaas.com/v1/tenlai/ws/realtimeproxy/hy/realtime_dialogue?'));
  assert.match(u, /model=hy-realtime/);
  assert.ok(!u.includes('api_key='));
  assert.ok(u.includes('speculation=off'));
  assert.ok(!hyEndpoint({ key: 'sk-a', speculation: 'on' }).includes('speculation='));
  assert.throws(() => hyEndpoint({ key: 'bad key with space' }));
});

test('createHyLive authenticates with Authorization Bearer header', () => {
  const m = mockSocket();
  const ctl = createHyLive({ key: 'sk-bearer-live-9', emit() {} }, m.Mock);
  try {
    assert.equal(m.sockets[0].opts.headers.Authorization, 'Bearer sk-bearer-live-9');
    assert.ok(!m.sockets[0].url.includes('sk-bearer-live-9'));
  } finally { ctl.close(); }
});

test('handshake session.update uses 16k/24k PCM, server_asr, duplex vad, f1 voice; emits ready after session.updated', () => {
  const f = start({ vad: 'server_vad', webSearch: true, speculation: 'on' });
  try {
    assert.equal(f.ctl.audio('AAA='), undefined);
    assert.equal(f.sock.frames.length, 0); // no audio or session.update before session.created
    f.push({ type: 'session.created' });
    const upd = f.sock.frames[0];
    assert.equal(upd.type, 'session.update');
    const s = upd.session;
    assert.equal(s.audio.input.format.type, 'audio/pcm'); assert.equal(s.audio.input.format.rate, 16000);
    assert.equal(s.audio.output.format.rate, 24000); assert.equal(s.audio.output.voice, 'f1');
    assert.equal(s.audio.input.turn_detection.type, 'server_vad');
    assert.equal(s.audio.input.transcription.model, 'server_asr');
    assert.deepEqual(s.tools, [{ type: 'web_search' }]);
    assert.ok(s.instructions.includes('Teach English'));
    assert.equal(f.events.some(e => e.type === 'ready'), false);
    f.push({ type: 'session.updated' });
    assert.equal(f.events[0].type, 'ready');
    f.ctl.audio('AQI=');
    assert.equal(f.types().at(-1), 'input_audio_buffer.append');
  } finally { f.ctl.close(); }
});

test('user delta replaces full text while assistant delta appends; audio streams from response.output_audio.delta', () => {
  const f = start();
  try {
    f.push({ type: 'session.created' }); f.push({ type: 'session.updated' });
    f.push({ type: 'input_audio_buffer.speech_started', item_id: 'u1' });
    f.push({ type: 'conversation.item.input_audio_transcription.delta', item_id: 'u1', delta: 'Hel' });
    f.push({ type: 'conversation.item.input_audio_transcription.delta', item_id: 'u1', delta: 'Hello' });
    f.push({ type: 'conversation.item.input_audio_transcription.completed', item_id: 'u1', transcript: 'Hello teacher.' });
    f.push({ type: 'response.created', response: { id: 'r1' } });
    f.push({ type: 'response.output_item.added', response_id: 'r1', item: { id: 'a1' } });
    f.push({ type: 'response.output_audio.delta', response_id: 'r1', item_id: 'a1', delta: 'AQI=' });
    f.push({ type: 'response.output_audio_transcript.delta', response_id: 'r1', item_id: 'a1', delta: 'Nice ' });
    f.push({ type: 'response.output_audio_transcript.delta', response_id: 'r1', item_id: 'a1', delta: 'try!' });
    f.push({ type: 'response.done', response: { id: 'r1', status: 'completed', usage: { input_token_details: { audio_tokens: '50' }, output_token_details: { audio_tokens: '100' } } } });
    assert.deepEqual(f.events.find(e => e.type === 'audio'), { type: 'audio', data: 'AQI=' });
    const userMsgs = f.events.filter(e => e.type === 'message' && e.role === 'user');
    assert.equal(userMsgs.at(-1).text, 'Hello teacher.'); assert.equal(userMsgs.at(-1).final, true);
    assert.equal(userMsgs.at(-2).text, 'Hello'); // replaced, not 'HelHello'
    const asMsgs = f.events.filter(e => e.type === 'message' && e.role === 'assistant');
    assert.equal(asMsgs.at(-1).text, 'Nice try!'); assert.equal(asMsgs.at(-1).final, true);
    const u = f.events.find(e => e.type === 'usage');
    assert.equal(u.inputAudio, 50); assert.equal(u.outputAudio, 100); assert.ok(u.cost > 0);
  } finally { f.ctl.close(); }
});

test('interrupt and barge-in stop local output, ignore late cancelled audio, and still count cancelled usage', () => {
  const f = start();
  try {
    f.push({ type: 'session.updated' });
    f.push({ type: 'response.created', response: { id: 'rOld' } });
    f.push({ type: 'response.output_item.added', response_id: 'rOld', item: { id: 'aOld' } });
    f.push({ type: 'response.output_audio_transcript.delta', response_id: 'rOld', item_id: 'aOld', delta: 'Partial' });
    f.ctl.interrupt(); f.ctl.interrupt(); // only one cancel
    assert.equal(f.sock.frames.filter(x => x.type === 'response.cancel').length, 1);
    f.push({ type: 'response.output_audio.delta', response_id: 'rOld', item_id: 'aOld', delta: 'IGNORED' });
    assert.equal(f.events.filter(e => e.type === 'audio').length, 0);
    f.push({ type: 'response.done', response: { id: 'rOld', status: 'cancelled', usage: { output_token_details: { audio_tokens: 500 } } } });
    const u = f.events.find(e => e.type === 'usage');
    assert.equal(u.outputAudio, 500, 'cancelled turn usage must still be counted');
    const msg = f.events.filter(e => e.type === 'message' && e.role === 'assistant').at(-1);
    assert.equal(msg.final, true); assert.equal(msg.text, 'Partial');
  } finally { f.ctl.close(); }
});

test('request error response_create_not_allowed does not drop session; server_error fails; auth close detected; key redacted', () => {
  const f = start();
  try {
    f.push({ type: 'session.created' });
    f.push({ type: 'error', error: { type: 'invalid_request_error', code: 'response_create_not_allowed', message: 'not allowed' } });
    assert.equal(f.events.at(-1).type, 'notice');
    assert.equal(f.events.some(e => e.type === 'closed'), false);
    f.push({ type: 'error', error: { type: 'server_error', code: 'upstream_unavailable', message: 'down sk-hy-secret-test' } });
    assert.ok(f.events.some(e => e.type === 'closed'));
    assert.ok(!JSON.stringify(f.events).includes('sk-hy-secret-test'));
  } finally { f.ctl.close(); }
  const g = start();
  try { g.sock.emit('close', 1006, Buffer.from('Authentication failed')); assert.match(g.events.find(e => e.type === 'error').text, /鉴权失败/); } finally { g.ctl.close(); }
});

test('estimateHyUsage subtracts cached from input billing and never double-counts speculative tokens', () => {
  const cost = estimateHyUsage({
    input_token_details: { text_tokens: 1000, audio_tokens: 2000, cached_tokens_details: { text_tokens: 800, audio_tokens: 500 } },
    output_token_details: { text_tokens: 100, audio_tokens: 1500 },
    web_search: { calls: 2 },
    speculative_token_details: { total_tokens: 9000 },
  });
  assert.equal(cost.cost, 0.16815);
  assert.equal(cost.cachedTokens, 1300);
  assert.equal(cost.speculationTokens, 9000);
  assert.equal(estimateHyUsage(null), null);
});
