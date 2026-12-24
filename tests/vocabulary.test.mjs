import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isGurmukhi } from '../site/js/gemini.js';
import { WORDS } from '../site/js/vocabulary.js';

test('every built-in word is complete, unique and in Gurmukhi', () => {
  assert.equal(new Set(WORDS.map((word) => word.text)).size, 100);
  for (const { text, result } of WORDS) {
    const [{ punjabi, meaning, examples }] = result.meanings;
    assert.ok(isGurmukhi(result.pronunciation) && isGurmukhi(punjabi) && meaning, text);
    assert.equal(examples.length, 2, text);
    for (const example of examples) assert.ok(example.toLowerCase().includes(text.slice(0, -1)), `${text}: ${example}`);
  }
});
