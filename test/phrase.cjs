'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

test('single-tap phrase expansion joins adjacent words, resets cleanly, and stops at punctuation', async () => {
  const { tokenizeSentence, expansionOptions, expandRange, findRangeForPhrase } = await import('../src/phrase.js');
  const sample = 'Let’s figure out how to address the issue.';
  const { words } = tokenizeSentence(sample);
  assert.equal(words[1].text, 'figure');
  assert.equal(words[2].text, 'out');

  const origin = { start: 1, end: 1, originStart: 1, originEnd: 1 };
  const opts = expansionOptions(sample, origin);
  assert.equal(opts.canPrev, true);
  assert.equal(opts.prevWord, 'Let’s');
  assert.equal(opts.canNext, true);
  assert.equal(opts.nextWord, 'out');
  assert.equal(opts.canReset, false);

  const next = expandRange(sample, origin, 'next');
  assert.equal(next.phrase, 'figure out');
  assert.deepEqual(next.range, { start: 1, end: 2, originStart: 1, originEnd: 1 });
  assert.equal(expansionOptions(sample, next.range).canReset, true);

  const reset = expandRange(sample, next.range, 'reset');
  assert.equal(reset.phrase, 'figure');
  assert.deepEqual(reset.range, origin);

  const punctuated = 'Hello, world. Next line\nhere';
  const rHello = findRangeForPhrase(punctuated, 'hello');
  assert.equal(expansionOptions(punctuated, rHello).canNext, false);
  const rLine = findRangeForPhrase(punctuated, 'line');
  assert.equal(expansionOptions(punctuated, rLine).canNext, false);

  const found = findRangeForPhrase(sample, 'FIGURE OUT');
  assert.deepEqual(found, { start: 1, end: 2, originStart: 1, originEnd: 2 });
});

test('phrase expansion respects the 6-word cap', async () => {
  const { expandRange, expansionOptions } = await import('../src/phrase.js');
  const sentence = 'one two three four five six seven';
  let range = { start: 0, end: 0, originStart: 0, originEnd: 0 };
  for (let i = 0; i < 5; i++) {
    const step = expandRange(sentence, range, 'next');
    assert.ok(step);
    range = step.range;
  }
  assert.equal(expansionOptions(sentence, range).canNext, false);
  assert.equal(expandRange(sentence, range, 'next'), null);
});
