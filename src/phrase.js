// Sentence tokenization and single-tap phrase expansion for mobile and desktop lookup.
export const WORDS_PATTERN = /([A-Za-z]+(?:[’'-][A-Za-z]+)*)/g;
export const WORD_PATTERN = /^[A-Za-z]+(?:[’'-][A-Za-z]+)*$/;
const JOIN_PATTERN = /^[ \t‐‑-]+$/;
const MAX_PHRASE_WORDS = 6;
const MAX_PHRASE_CHARS = 100;

const normWord = s => String(s || '')
  .normalize('NFKC')
  .replace(/[‘’]/g, "'")
  .replace(/[‐‑]/g, '-')
  .trim()
  .toLowerCase();

export function tokenizeSentence(text) {
  const parts = String(text || '').split(WORDS_PATTERN);
  const words = [];
  const partToWord = new Map();
  for (let i = 0; i < parts.length; i++) {
    if (WORD_PATTERN.test(parts[i])) {
      partToWord.set(i, words.length);
      words.push({ index: words.length, partIndex: i, text: parts[i] });
    }
  }
  return { parts, words, partToWord };
}

function validRange(words, range) {
  return Boolean(
    range &&
    Number.isInteger(range.start) &&
    Number.isInteger(range.end) &&
    range.start >= 0 &&
    range.end >= range.start &&
    range.end < words.length
  );
}

export function phraseFromRange(text, range) {
  const { words } = tokenizeSentence(text);
  if (!validRange(words, range)) return '';
  const phrase = words.slice(range.start, range.end + 1).map(w => w.text).join(' ');
  return phrase.length <= MAX_PHRASE_CHARS ? phrase : '';
}

export function expansionOptions(text, range) {
  const empty = { canPrev: false, canNext: false, prevWord: '', nextWord: '', canReset: false };
  const { parts, words } = tokenizeSentence(text);
  if (!validRange(words, range)) return empty;
  const count = range.end - range.start + 1;
  let canPrev = false, prevWord = '';
  if (count < MAX_PHRASE_WORDS && range.start > 0) {
    const sep = parts[words[range.start - 1].partIndex + 1] || '';
    if (JOIN_PATTERN.test(sep)) {
      const candidate = words.slice(range.start - 1, range.end + 1).map(w => w.text).join(' ');
      if (candidate.length <= MAX_PHRASE_CHARS) {
        canPrev = true;
        prevWord = words[range.start - 1].text;
      }
    }
  }
  let canNext = false, nextWord = '';
  if (count < MAX_PHRASE_WORDS && range.end + 1 < words.length) {
    const sep = parts[words[range.end].partIndex + 1] || '';
    if (JOIN_PATTERN.test(sep)) {
      const candidate = words.slice(range.start, range.end + 2).map(w => w.text).join(' ');
      if (candidate.length <= MAX_PHRASE_CHARS) {
        canNext = true;
        nextWord = words[range.end + 1].text;
      }
    }
  }
  const canReset = Number.isInteger(range.originStart) && Number.isInteger(range.originEnd) &&
    (range.start !== range.originStart || range.end !== range.originEnd);
  return { canPrev, canNext, prevWord, nextWord, canReset };
}

export function expandRange(text, range, direction) {
  const opts = expansionOptions(text, range);
  let next;
  if (direction === 'prev' && opts.canPrev) {
    next = { ...range, start: range.start - 1 };
  } else if (direction === 'next' && opts.canNext) {
    next = { ...range, end: range.end + 1 };
  } else if (direction === 'reset' && opts.canReset) {
    next = { ...range, start: range.originStart, end: range.originEnd };
  } else {
    return null;
  }
  const phrase = phraseFromRange(text, next);
  return phrase ? { range: next, phrase } : null;
}

export function findRangeForPhrase(text, phrase) {
  const target = normWord(phrase).split(/\s+/).filter(Boolean);
  if (!target.length || target.length > MAX_PHRASE_WORDS) return null;
  const { words } = tokenizeSentence(text);
  if (target.length > words.length) return null;
  for (let i = 0; i <= words.length - target.length; i++) {
    let match = true;
    for (let j = 0; j < target.length; j++) {
      if (normWord(words[i + j].text) !== target[j]) { match = false; break; }
    }
    if (match) return { start: i, end: i + target.length - 1, originStart: i, originEnd: i + target.length - 1 };
  }
  return null;
}
