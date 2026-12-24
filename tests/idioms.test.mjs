import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isGurmukhi } from '../site/js/gemini.js';
import { IDIOMS, TOPICS } from '../site/js/idioms.js';

test('every built-in idiom is complete and in Gurmukhi', () => {
  assert.equal(new Set(IDIOMS.map((idiom) => idiom.text)).size, 60);
  for (const { topic, text, result } of IDIOMS) {
    assert.ok(TOPICS.includes(topic), text);
    for (const punjabi of [result.pronunciation, result.literal, result.meanings[0].punjabi]) assert.ok(isGurmukhi(punjabi), `${text}: ${punjabi}`);
    assert.equal(result.meanings[0].examples.length, 2, text);
  }
});
