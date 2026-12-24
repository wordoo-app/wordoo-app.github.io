import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isGurmukhi } from '../site/js/gemini.js';
import { GRAMMAR_TOPICS, RULES } from '../site/js/grammar.js';

test('every grammar rule is complete, unique and in Gurmukhi', () => {
  assert.equal(new Set(RULES.map((rule) => rule.text)).size, 40);
  for (const { topic, text, result } of RULES) {
    assert.ok(GRAMMAR_TOPICS.includes(topic), text);
    assert.ok(isGurmukhi(result.summary), text);
    assert.ok(result.wrong && result.right && result.wrong !== result.right, text);
    for (const part of result.parts) {
      assert.ok(isGurmukhi(part.punjabi), `${text}: ${part.punjabi}`);
      assert.ok(part.example.toLowerCase().includes(part.title.toLowerCase()), `${text}: ${part.example}`);
    }
  }
});
