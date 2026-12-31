'use strict';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'your', 'have', 'been',
  'were', 'what', 'when', 'where', 'which', 'will', 'would', 'could', 'should',
  'about', 'there', 'their', 'they', 'them', 'then', 'than', 'into', 'just',
  'more', 'some', 'very', 'only', 'also', 'here', 'does', 'done', 'make', 'like',
]);

const clip = (value, max) => {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!s) return '';
  return s.length > max ? s.slice(0, Math.max(1, max - 1)) + '…' : s;
};

const isEn = locale => typeof locale === 'string' && locale.toLowerCase().startsWith('en');

function formatClock(seconds) {
  const n = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
}

function formatDate(at, locale) {
  const d = new Date(at);
  if (!Number.isFinite(+d)) return '';
  try {
    return d.toLocaleString(isEn(locale) ? 'en' : 'zh', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return d.toISOString().slice(5, 16).replace('T', ' ');
  }
}

function extractTerm(raw) {
  if (typeof raw !== 'string') return null;
  const sentence = raw.replace(/\s+/g, ' ').trim().slice(0, 1600);
  if (!sentence) return null;
  const stripped = sentence
    .replace(/[`*_~[\]()]/g, ' ')
    .replace(/^[“"'([{]+|[.,!?;:…“”"')\]}]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped && stripped.length <= 100 && /^[A-Za-z]+(?:[ ’'-][A-Za-z]+)*$/.test(stripped)) {
    const words = stripped.split(/\s+/);
    if (words.length <= 6) {
      return { word: stripped.replace(/[‘’]/g, "'").replace(/[‐‑]/g, '-'), sentence };
    }
  }
  const tokens = sentence.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g);
  if (!tokens || !tokens.length) return null;
  const chosen = tokens.find(tok => tok.length >= 4 && !STOP_WORDS.has(tok.toLowerCase())) || tokens[0];
  return { word: chosen.replace(/[‘’]/g, "'").replace(/[‐‑]/g, '-'), sentence };
}

function formatCopy(entry, en) {
  if (!entry?.word) return '';
  const lines = [entry.phonetic ? `${entry.word}  ${entry.phonetic}` : entry.word];
  if (entry.lemma && entry.lemma !== entry.word) lines.push(`${en ? 'Lemma' : '词元'}: ${entry.lemma}`);
  if (entry.meaning) lines.push(entry.meaning);
  if (entry.example) lines.push(`${en ? 'Example' : '例句'}: ${entry.example}`);
  if (entry.translation) lines.push(entry.translation);
  if (entry.source) lines.push(`[${entry.source}]`);
  return lines.join('\n').slice(0, 7800);
}

function buildStudioView(_scope, caps = {}) {
  const en = isEn(caps?.locale);
  const t = (zh, english) => (en ? english : zh);
  const components = Array.isArray(caps?.components) ? caps.components : [];
  const supportsV2 = components.includes('tabs') && components.includes('form') && components.includes('textField') && components.includes('toggle');

  const lookupDetails = {
    type: 'keyValue',
    items: [
      [t('词语', 'Term'), { $: 'data.lookup.word' }],
      [t('音标', 'Phonetic'), { $: 'data.lookup.phonetic' }],
      [t('释义', 'Meaning'), { $: 'data.lookup.meaning' }],
      [t('例句', 'Example'), { $: 'data.lookup.example' }],
      [t('译文', 'Translation'), { $: 'data.lookup.translation' }],
      [t('来源', 'Source'), { $: 'data.lookup.source' }],
    ],
  };

  const lookupActions = {
    type: 'actions',
    items: [
      { label: t('收藏生词', 'Save word'), icon: 'bookmark', ...(supportsV2 ? {} : { style: 'primary' }), action: 'save-current' },
      { label: t('AI 语境释义', 'AI lookup'), icon: 'sparkle', action: 'panel-ai-explain' },
      { label: t('在线词典', 'Online'), icon: 'globe', action: 'panel-online' },
      { label: t('复制释义', 'Copy'), icon: 'copy', action: 'copy-current' },
    ],
  };

  if (!supportsV2) {
    return {
      v: 1,
      type: 'stack',
      title: t('英语工作台', 'English Studio'),
      children: [
        {
          type: 'row',
          children: [
            { type: 'metric', label: t('生词', 'Words'), value: { $: 'data.stats.words' } },
            { type: 'metric', label: t('练习', 'Sessions'), value: { $: 'data.stats.sessions' } },
            { type: 'metric', label: t('水平', 'Level'), value: { $: 'data.stats.level' } },
          ],
        },
        lookupDetails,
        lookupActions,
        { type: 'text', text: t('最近生词', 'Recent words'), tone: 'muted' },
        { type: 'list', items: { $: 'data.words' } },
      ],
    };
  }

  return {
    v: 2,
    accent: 'app',
    type: 'stack',
    title: t('英语工作台', 'English Studio'),
    style: { gap: 'M' },
    children: [
      {
        type: 'row',
        children: [
          { type: 'metric', label: t('生词', 'Words'), value: { $: 'data.stats.words' } },
          { type: 'metric', label: t('练习', 'Sessions'), value: { $: 'data.stats.sessions' } },
          { type: 'metric', label: t('水平', 'Level'), value: { $: 'data.stats.level' } },
        ],
      },
      {
        type: 'tabs',
        items: [
          {
            label: t('查词', 'Lookup'),
            children: [
              {
                type: 'form',
                label: t('快速查词', 'Quick lookup'),
                submit: 'lookup-form',
                submitLabel: t('本地查词', 'Offline lookup'),
                children: [
                  {
                    type: 'textField',
                    label: t('英文单词或短语', 'Word or phrase'),
                    bind: 'data.query.word',
                    required: true,
                    maxLength: 100,
                    placeholder: 'figure out',
                  },
                  {
                    type: 'textField',
                    label: t('所在原句（可选）', 'Sentence (optional)'),
                    bind: 'data.query.sentence',
                    multiline: true,
                    maxLines: 2,
                    maxLength: 1000,
                    placeholder: 'Let’s figure out how to address the issue.',
                  },
                ],
              },
              lookupDetails,
              lookupActions,
            ],
          },
          {
            label: t('生词本', 'Wordbook'),
            children: [
              { type: 'text', text: t('点按词条可查看详情或移除。', 'Tap an item to inspect or remove it.'), tone: 'muted' },
              { type: 'list', items: { $: 'data.words' } },
              {
                type: 'actions',
                items: [
                  { label: t('移除当前词', 'Remove current'), icon: 'delete', action: 'remove-current' },
                  { label: t('复制当前词', 'Copy current'), icon: 'copy', action: 'copy-current' },
                ],
              },
            ],
          },
          {
            label: t('历史', 'History'),
            children: [
              { type: 'list', items: { $: 'data.sessions' } },
              { type: 'divider' },
              { type: 'text', text: { $: 'data.sessionPreview.title' }, tone: 'muted' },
              { type: 'list', items: { $: 'data.sessionPreview.lines' } },
            ],
          },
          {
            label: t('档案', 'Profile'),
            children: [
              {
                type: 'form',
                label: t('学习档案', 'Learning profile'),
                submit: 'save-profile',
                submitLabel: t('保存档案', 'Save profile'),
                children: [
                  { type: 'textField', label: t('英语水平', 'Level'), bind: 'data.profile.level', maxLength: 80, placeholder: 'B1' },
                  { type: 'textField', label: t('学习目标', 'Goal'), bind: 'data.profile.goal', multiline: true, maxLines: 2, maxLength: 300 },
                  { type: 'textField', label: t('练习偏好', 'Preferences'), bind: 'data.profile.notes', multiline: true, maxLines: 3, maxLength: 1000 },
                  { type: 'toggle', label: t('共享学习记忆', 'Share memory'), bind: 'data.profile.share' },
                ],
              },
              {
                type: 'callout',
                tone: 'info',
                text: t(
                  '实时语音练习请在完整网页版打开；Android 如需开麦全双工通话，请在手机 Chrome 打开本机网页地址，或在 App 内使用无麦文字练习。',
                  'Open the full DSH Web page for live speaking practice. On Android, open the local URL in Chrome for microphone calls or use Listen & type in-app.'
                ),
              },
            ],
          },
        ],
      },
    ],
  };
}

function setupDshGo(ctx, { memory, settings, dictionary }) {
  if (typeof ctx?.inject !== 'function') return;
  ctx.inject(['dshGo'], gctx => {
    const dshGo = gctx.dshGo || gctx.get?.('dshGo');
    if (!dshGo) return;

    let lastLookup = { word: '', lemma: '', phonetic: '', meaning: '', example: '', translation: '', source: '', sentence: '' };
    let selectedSessionId = '';
    const feeds = new Set();

    function buildData(mem, locale) {
      const en = isEn(locale);
      const words = Array.isArray(mem?.words) ? mem.words : [];
      const sessions = Array.isArray(mem?.sessions) ? mem.sessions : [];
      const profile = mem?.profile || {};
      const pickedSession = selectedSessionId ? sessions.find(s => s.id === selectedSessionId) : sessions[0];
      return {
        stats: {
          words: words.length,
          sessions: sessions.length,
          level: clip(profile.level, 24) || 'B1',
        },
        query: {
          word: clip(lastLookup.word, 100),
          sentence: clip(lastLookup.sentence, 1000),
        },
        lookup: {
          word: clip(lastLookup.word, 100) || '—',
          phonetic: clip(lastLookup.phonetic, 120) || '—',
          meaning: clip(lastLookup.meaning, 600) || (en
            ? 'Enter a word above or long-press a message to look up.'
            : '在上方输入英文词或长按聊天消息即可查词。'),
          example: clip(lastLookup.example, 400) || '—',
          translation: clip(lastLookup.translation, 400) || '—',
          source: clip(lastLookup.source, 120) || '—',
        },
        words: words.slice(0, 25).map(w => {
          const row = {
            title: clip(w.word, 60),
            subtitle: clip(w.meaning, 90) || clip(w.phonetic, 40) || '—',
            icon: 'bookmark',
            action: { id: 'select-word', args: { word: clip(w.word, 100) } },
          };
          if (w.phonetic) row.trailing = clip(w.phonetic, 24);
          return row;
        }),
        sessions: sessions.slice(0, 15).map(s => ({
          title: clip(s.title, 48),
          subtitle: `${formatDate(s.at, locale)} · ${formatClock(s.duration)} · ${(s.messages || []).length}`,
          icon: 'history',
          action: { id: 'select-session', args: { id: clip(s.id, 120) } },
        })),
        sessionPreview: {
          title: pickedSession
            ? clip(pickedSession.title, 60)
            : (en ? 'No saved practice sessions yet.' : '还没有已保存的练习记录。'),
          lines: pickedSession
            ? (pickedSession.messages || []).slice(-10).map(m => ({
              title: m.role === 'user' ? (en ? 'You' : '你') : (en ? 'Partner' : '对话伙伴'),
              subtitle: clip(m.text, 160),
              icon: m.role === 'user' ? 'user' : 'chat',
            }))
            : [],
        },
        profile: {
          level: clip(profile.level, 80),
          goal: clip(profile.goal, 300),
          notes: clip(profile.notes, 1000),
          share: Boolean(profile.share),
        },
      };
    }

    async function publishAll(snapshot) {
      const mem = snapshot || await memory.get();
      for (const feed of [...feeds]) {
        try { feed.emit(buildData(mem, feed.locale)); } catch {}
      }
    }

    function setLookup(result, sentence = '') {
      lastLookup = {
        word: clip(result?.word, 100),
        lemma: clip(result?.lemma, 100),
        phonetic: clip(result?.phonetic, 150),
        meaning: clip(result?.meaning, 1500),
        example: clip(result?.example, 800),
        translation: clip(result?.translation, 800),
        source: clip(result?.source, 160),
        sentence: clip(sentence, 1600),
      };
      void publishAll().catch(() => {});
    }

    async function currentExplainOverride() {
      const saved = await settings.get();
      return saved?.explainProvider && saved?.explainModel
        ? { provider: saved.explainProvider, model: saved.explainModel, reasoningEffort: saved.explainReasoningEffort }
        : undefined;
    }

    const unsubscribe = typeof memory.subscribe === 'function'
      ? memory.subscribe(next => { void publishAll(next).catch(() => {}); })
      : () => {};
    gctx.effect?.(() => () => { unsubscribe(); feeds.clear(); });

    dshGo.on('lookup-word', async (scope, event) => {
      const en = isEn(event?.locale);
      const extracted = extractTerm(scope?.message);
      if (!extracted) return { toast: en ? 'No English word found' : '未找到英文单词' };
      const result = await dictionary.lookup(extracted.word, extracted.sentence);
      setLookup(result, extracted.sentence);
      const note = result.meaning
        ? `${result.word}: ${result.meaning}`
        : (en ? `${result.word}: not in offline lexicon` : `${result.word}：本地未收录，可点 AI 释义`);
      return { open: 'panel:studio', toast: clip(note, 40) };
    });

    dshGo.on('ai-explain', (scope, event) => {
      const en = isEn(event?.locale);
      const extracted = extractTerm(scope?.message);
      if (!extracted) return { toast: en ? 'No English word found' : '未找到英文单词' };
      return {
        pending: { label: en ? 'AI looking up…' : 'AI 释义中…', timeoutMs: 60_000 },
        result: async signal => {
          const override = await currentExplainOverride();
          const result = await dictionary.explain(ctx, extracted.word, extracted.sentence, override, signal);
          setLookup(result, extracted.sentence);
          return {
            copy: formatCopy(result, en),
            toast: clip(`${result.word} · ${result.meaning}`, 40),
          };
        },
      };
    });

    dshGo.panel('studio', {
      view: buildStudioView,
      data: (_scope, emit, caps) => {
        const feed = { emit, locale: caps?.locale || 'zh' };
        feeds.add(feed);
        void memory.get().then(mem => {
          if (feeds.has(feed)) emit(buildData(mem, feed.locale));
        }).catch(() => {});
        return () => { feeds.delete(feed); };
      },
      actions: {
        'lookup-form': async (_scope, event) => {
          const en = isEn(event?.locale);
          const values = event?.value?.values || {};
          const word = clip(values['data.query.word'], 100);
          const sentence = clip(values['data.query.sentence'], 1600);
          if (!word) return { toast: en ? 'Enter a word first' : '请先输入英文词' };
          const result = await dictionary.lookup(word, sentence);
          setLookup(result, sentence);
          const mem = await memory.get();
          return {
            patch: buildData(mem, event?.locale),
            toast: clip(result.meaning ? `${result.word}: ${result.meaning}` : (en ? 'Not in offline lexicon' : '本地暂未收录，可试 AI 释义'), 40),
          };
        },
        'panel-online': (_scope, event) => {
          const en = isEn(event?.locale);
          const word = lastLookup.word;
          if (!word) return { toast: en ? 'Look up a word first' : '请先输入并查找一个词' };
          return {
            pending: { label: en ? 'Online lookup…' : '在线查词中…', timeoutMs: 15_000 },
            result: async () => {
              const result = await dictionary.online(word);
              setLookup(result, lastLookup.sentence);
              const mem = await memory.get();
              return { patch: buildData(mem, event?.locale), toast: clip(`${result.word} · ${result.meaning}`, 40) };
            },
          };
        },
        'panel-ai-explain': (_scope, event) => {
          const en = isEn(event?.locale);
          const word = lastLookup.word;
          const sentence = lastLookup.sentence;
          if (!word) return { toast: en ? 'Look up a word first' : '请先输入并查找一个词' };
          return {
            pending: { label: en ? 'AI looking up…' : 'AI 释义中…', timeoutMs: 60_000 },
            result: async signal => {
              const override = await currentExplainOverride();
              const result = await dictionary.explain(ctx, word, sentence, override, signal);
              setLookup(result, sentence);
              const mem = await memory.get();
              return { patch: buildData(mem, event?.locale), toast: clip(`${result.word} · ${result.meaning}`, 40) };
            },
          };
        },
        'save-current': async (_scope, event) => {
          const en = isEn(event?.locale);
          if (!lastLookup.word) return { toast: en ? 'No word to save' : '暂无可收藏的词' };
          const mem = await memory.update('word', {
            word: lastLookup.word,
            lemma: lastLookup.lemma || lastLookup.word,
            meaning: lastLookup.meaning || '',
            phonetic: lastLookup.phonetic || '',
            sentence: lastLookup.sentence || '',
            example: lastLookup.example || '',
            translation: lastLookup.translation || '',
          });
          return { patch: buildData(mem, event?.locale), toast: en ? 'Saved to Wordbook' : '已保存到生词本' };
        },
        'copy-current': (_scope, event) => {
          const en = isEn(event?.locale);
          const text = formatCopy(lastLookup, en);
          if (!text) return { toast: en ? 'Nothing to copy' : '暂无可复制内容' };
          return { copy: text, toast: en ? 'Copied' : '已复制释义' };
        },
        'select-word': async (_scope, event) => {
          const en = isEn(event?.locale);
          const target = clip(event?.value?.word, 100).toLowerCase();
          const mem = await memory.get();
          const found = mem.words.find(w => w.word === target);
          if (!found) return { toast: en ? 'Word not found' : '未找到该生词' };
          setLookup({ ...found, source: en ? 'Wordbook' : '生词本' }, found.sentence || found.example || '');
          return { patch: buildData(mem, event?.locale), toast: clip(`${found.word}: ${found.meaning}`, 40) };
        },
        'remove-current': async (_scope, event) => {
          const en = isEn(event?.locale);
          if (!lastLookup.word) return { toast: en ? 'Select a word first' : '请先点选一个生词' };
          const mem = await memory.update('removeWord', { word: lastLookup.word });
          return { patch: buildData(mem, event?.locale), toast: en ? 'Removed from Wordbook' : '已从生词本移除' };
        },
        'select-session': async (_scope, event) => {
          const id = clip(event?.value?.id, 160);
          selectedSessionId = id;
          const mem = await memory.get();
          return { patch: buildData(mem, event?.locale) };
        },
        'save-profile': async (_scope, event) => {
          const en = isEn(event?.locale);
          const values = event?.value?.values || {};
          const patch = {
            level: clip(values['data.profile.level'], 80),
            goal: clip(values['data.profile.goal'], 300),
            notes: clip(values['data.profile.notes'], 1000),
            share: Boolean(values['data.profile.share']),
          };
          const mem = await memory.update('profile', patch);
          return { patch: buildData(mem, event?.locale), toast: en ? 'Profile saved' : '学习档案已保存' };
        },
      },
    });
  });
}

module.exports = { setupDshGo, buildStudioView, extractTerm, formatCopy };
