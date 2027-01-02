'use strict';
const WS = require('ws');
const { randomUUID } = require('node:crypto');

const MODEL = 'hy-realtime';
const DEFAULT_VAD = 'server_duplex_vad';
const VAD_MODES = ['server_duplex_vad', 'server_vad'];
const HY_URL_BASE = 'wss://tokenhub.tencentmaas.com/v1/tenlai/ws/realtimeproxy/hy/realtime_dialogue';

// TokenHub console price for hy-realtime (CNY per 1M tokens unless noted).
const PRICES = Object.freeze({ inputAudio: 30, inputText: 6, cached: 1.5, outputAudio: 40, outputText: 80, searchCall: 0.026 });
const num = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
const round5 = n => Math.round(n * 100000) / 100000;

function hyEndpoint({ key, speculation = 'off' } = {}) {
  if (typeof key !== 'string' || !key.trim() || /[\s\0\r\n]/.test(key.trim())) throw Error('未配置有效的腾讯云 TokenHub API Key。');
  // Long-lived keys must use the Authorization: Bearer header; the api_key
  // query parameter is reserved for short-lived websocket tickets.
  const params = ['model=' + MODEL];
  const on = speculation === 'on' || speculation === true;
  if (!on) params.push('speculation=off');
  return `${HY_URL_BASE}?${params.join('&')}`;
}

// Official billing rule: cached tokens are already inside input tokens, and
// cancelled speculative runs are already inside response.usage (never add twice).
function estimateHyUsage(usage) {
  if (!usage || typeof usage !== 'object') return null;
  const det = usage.input_token_details || {};
  const ia = num(det.audio_tokens), it = num(det.text_tokens);
  const cd = det.cached_tokens_details || {};
  let ca = cd.audio_tokens !== undefined ? num(cd.audio_tokens) : 0;
  let ct = cd.text_tokens !== undefined ? num(cd.text_tokens) : 0;
  if (cd.audio_tokens === undefined && cd.text_tokens === undefined && usage.cached_tokens !== undefined) {
    // Fallback when only aggregate cached tokens exist: cap against input audio first.
    const total = Math.min(num(usage.cached_tokens), ia + it);
    ca = Math.min(ia, total); ct = total - ca;
  }
  ca = Math.min(ca, ia); ct = Math.min(ct, it);
  const oa = num(usage.output_token_details?.audio_tokens), ot = num(usage.output_token_details?.text_tokens);
  const searches = num(usage.web_search?.calls ?? usage.web_search?.queries);
  const cost = (ia - ca) * PRICES.inputAudio / 1e6 + (it - ct) * PRICES.inputText / 1e6 +
    (ca + ct) * PRICES.cached / 1e6 + oa * PRICES.outputAudio / 1e6 + ot * PRICES.outputText / 1e6 +
    searches * PRICES.searchCall;
  const sd = usage.speculative_token_details;
  const specCost = sd && typeof sd === 'object'
    ? (num(sd.input_token_details?.audio_tokens) * PRICES.inputAudio + num(sd.input_token_details?.text_tokens) * PRICES.inputText +
       num(sd.output_token_details?.audio_tokens) * PRICES.outputAudio + num(sd.output_token_details?.text_tokens) * PRICES.outputText) / 1e6
    : 0;
  return {
    cost: round5(cost), totalTokens: ia + it + oa + ot, inputAudio: ia, inputText: it,
    cachedTokens: ca + ct, outputAudio: oa, outputText: ot, searches,
    speculationTokens: sd ? num(sd.total_tokens) : 0, specCost: round5(specCost),
  };
}

function createHyLive({ key, instructions = '', vad = DEFAULT_VAD, speculation = 'off', webSearch = false, emit }, Socket = WS) {
  if (!VAD_MODES.includes(vad)) vad = DEFAULT_VAD;
  const specOn = speculation === 'on' || speculation === true;
  const prompt = String(instructions || '').trim().slice(0, 32000) || 'You are a friendly English speaking partner. Keep replies natural and concise.';
  if (!key) throw Error('未配置腾讯云 TokenHub API Key');

  const cleanKey = key.trim();
  const ws = new Socket(hyEndpoint({ key: cleanKey, speculation: specOn ? 'on' : 'off' }), {
    headers: { Authorization: 'Bearer ' + cleanKey },
    handshakeTimeout: 12000, followRedirects: false, maxPayload: 8 * 1024 * 1024, perMessageDeflate: false,
  });

  let ended = false, ready = false, configured = false, response = '', currentUser = '', latestAssistant = '';
  let lastCaptionId = '';
  const lines = new Map(), canceled = new Set();
  let totalCost = 0;
  const startTimer = setTimeout(() => fail(`腾讯云语音连接超时，请检查网络，并确认已在 TokenHub 开启 ${MODEL} 的按量计费。`), 24000);
  startTimer.unref?.();
  // Provider recommends a Ping roughly every 20s.
  const pingTimer = setInterval(() => { try { if (!ended && ws.readyState === 1) ws.ping(); } catch {} }, 20000);
  pingTimer.unref?.();

  const safe = (s, n = 480) => String(s ?? '').replace(/sk-[a-z\d_-]+/gi, '***').split(String(key)).join('***').replace(/api_key=[^&\s]+/gi, 'api_key=***').slice(0, n);
  const send = (type, values = {}) => {
    if (!updatedOpen()) return false;
    try { ws.send(JSON.stringify({ event_id: 'evt_' + randomUUID(), type, ...values })); return true; }
    catch { return false; }
  };
  function updatedOpen() { return !ended && ws.readyState === 1; }

  function close(reason) {
    if (ended) return;
    ended = true; ready = false;
    clearTimeout(startTimer); clearInterval(pingTimer);
    try { if (ws.readyState === 1) ws.close(1000); else if (ws.readyState === 0) ws.terminate(); } catch {}
    emit({ type: 'closed', text: reason || '' });
  }
  function fail(msg) { if (ended) return; try { emit({ type: 'error', text: msg }); } finally { close(); } }
  function message(id, role, text, final = false) {
    if (!id) return;
    const k = role + ':' + id, prev = lines.get(k);
    if (prev && (prev.final || (prev.text === text && prev.final === final))) return;
    const m = { type: 'message', id: k, role, text: String(text ?? '').slice(0, 16000), final };
    lines.set(k, m);
    if (lines.size > 600) lines.delete(lines.keys().next().value);
    emit(m);
  }

  ws.on('unexpected-response', (_req, res) => {
    res.resume?.();
    const status = res.statusCode;
    const msg = status === 401 || status === 403
      ? `腾讯云 TokenHub 鉴权未通过（HTTP ${status}）：请检查 API Key 是否正确，并确认已在 TokenHub 开启 hy-realtime 的按量计费。`
      : `腾讯云 TokenHub 拒绝连接（HTTP ${status}）。请检查网络或 TokenHub 服务状态。`;
    fail(msg);
    try { _req.destroy(); } catch {}
  });
  ws.on('error', err => fail(`腾讯云语音连接失败：${safe(err.message)}`));
  ws.on('close', (code, reasonBuf) => {
    const reasonText = safe(reasonBuf ? reasonBuf.toString() : '', 120);
    if (!ready && /authentication failed/i.test(reasonText)) return fail('腾讯云 TokenHub API Key 鉴权失败，请检查密钥是否正确。');
    if (!ended) close(code === 1000 ? '' : `语音连接已结束（${code}${reasonText ? '：' + reasonText : ''}）。`);
  });
  const webSearchEnabled = Boolean(webSearch);

  ws.on('message', raw => {
    if (ended) return;
    let e; try { e = JSON.parse(raw.toString()); } catch { return; }
    const type = e.type || '';
    const rid = e.response_id || e.response?.id || response;
    if (type === 'session.created') {
      if (!configured) {
        configured = true;
        send('session.update', { session: {
          type: 'realtime',
          instructions: prompt,
          output_modalities: ['audio'],
          audio: {
            input: {
              format: { type: 'audio/pcm', rate: 16000 },
              transcription: { model: 'server_asr' },
              turn_detection: { type: vad },
            },
            output: { format: { type: 'audio/pcm', rate: 24000 }, voice: 'f1' },
          },
          ...(webSearchEnabled ? { tools: [{ type: 'web_search' }] } : {}),
        } });
      }
      return;
    }
    if (type === 'session.updated') {
      if (!ready) { ready = true; clearTimeout(startTimer); emit({ type: 'ready' }); }
      return;
    }
    if (type === 'error') {
      const code = String(e.error?.code || ''), msg = safe(e.error?.message || code || '未知错误');
      if (code === 'response_create_not_allowed' || code === 'conversation_already_has_active_response') {
        emit({ type: 'notice', text: '语音自动断句模式下暂不支持纯文字触发回复，请直接开口说话。' });
        return;
      }
      if (e.error?.type === 'server_error') return fail(`腾讯云语音服务异常：${msg}`);
      // Request-level issues keep the live session usable.
      emit({ type: 'error', text: `腾讯云请求提示：${msg}` });
      return;
    }
    if (type === 'input_audio_buffer.speech_started') {
      emit({ type: 'speech' }); // UI stops local playback immediately.
      if (response && !canceled.has(response)) { canceled.add(response); if (canceled.size > 100) canceled.delete(canceled.values().next().value); }
      currentUser = e.item_id || '';
      if (!currentUser) currentUser = 'u_' + randomUUID().slice(0, 8);
      return;
    }
    if (type === 'input_audio_buffer.committed') {
      if (e.item_id) currentUser = e.item_id;
      return;
    }
    if (type === 'conversation.item.input_audio_transcription.delta') {
      const uid = e.item_id || currentUser || (currentUser = 'u_' + randomUUID().slice(0, 8));
      // Hy delta is the full text so far, NOT an incremental fragment.
      message(uid, 'user', typeof e.delta === 'string' ? e.delta : (e.text || ''), false);
      return;
    }
    if (type === 'conversation.item.input_audio_transcription.completed') {
      const uid = e.item_id || currentUser || (currentUser = 'u_' + randomUUID().slice(0, 8));
      message(uid, 'user', typeof e.transcript === 'string' ? e.transcript : (lines.get('user:' + uid)?.text || ''), true);
      return;
    }
    if (type === 'response.created') { response = e.response?.id || ''; latestAssistant = ''; lastCaptionId = ''; return; }
    if (type === 'response.output_item.added') { if (e.item?.id) latestAssistant = e.item.id; return; }
    if (type === 'response.done') {
      const usage = estimateHyUsage(e.response?.usage);
      if (usage) {
        totalCost = round5(totalCost + usage.cost);
        emit({ type: 'usage', ...usage, sessionCost: totalCost });
      }
      if (response && rid && rid !== response) return;
      if (lastCaptionId) {
        const cur = lines.get(lastCaptionId);
        if (cur && !cur.final) message(cur.id.replace(/^assistant:/, ''), 'assistant', cur.text, true);
      }
      const status = e.response?.status || 'completed';
      response = ''; latestAssistant = ''; lastCaptionId = '';
      emit({ type: 'done' });
      if (status === 'failed') emit({ type: 'error', text: '腾讯云本轮回复失败：' + safe(e.response?.status_details?.error?.message || e.response?.status_details || '请稍后重试', 220) });
      else if (status === 'incomplete') emit({ type: 'notice', text: '本轮回复达到上下文长度上限被截断，建议结束本次练习后重新开始。' });
      return;
    }
    if (canceled.has(rid)) return;
    if (type === 'response.output_audio.delta') { if (e.delta) emit({ type: 'audio', data: e.delta }); return; }
    if (type === 'response.output_audio_transcript.delta' || type === 'response.output_audio_transcript.done') {
      const aid = e.item_id || latestAssistant || rid || (latestAssistant = 'a_' + randomUUID().slice(0, 8));
      const prev = lines.get('assistant:' + aid)?.text || '';
      const text = type === 'response.output_audio_transcript.delta' ? prev + (e.delta || '') : (typeof e.transcript === 'string' ? e.transcript : prev);
      lastCaptionId = 'assistant:' + aid;
      message(aid, 'assistant', text, type === 'response.output_audio_transcript.done');
      return;
    }
  });



  return {
    audio(data) {
      if (!ready || ended) return;
      if (ws.bufferedAmount > 1024 * 1024) return fail('腾讯云音频上传积压，请检查网络后重新练习。');
      send('input_audio_buffer.append', { audio: data });
    },
    text(value) {
      if (!ready || ended) throw Error('腾讯云语音模型尚未就绪。');
      const text = String(value || '').trim().slice(0, 2000);
      if (!text) return;
      const id = 'txt_' + randomUUID().replaceAll('-', '').slice(0, 18);
      send('conversation.item.create', { item: { id, type: 'message', role: 'user', content: [{ type: 'input_text', text }] } });
      if (vad === 'none') send('response.create');
      else emit({ type: 'notice', text: '混元语音自动断句模式下，文字已显示在本地；请直接开口让外教回答。' });
    },
    interrupt() {
      if (!response || canceled.has(response)) return;
      canceled.add(response);
      if (canceled.size > 100) canceled.delete(canceled.values().next().value);
      send('response.cancel');
    },
    close: () => close(),
  };
}

module.exports = { createHyLive, hyEndpoint, estimateHyUsage, MODEL, HY_URL_BASE };
