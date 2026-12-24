import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from '../site/js/dates.js';
import { isGurmukhi } from '../site/js/gemini.js';
import { IDIOMS, TOPICS, idiomOfDay } from '../site/js/idioms.js';

test('every built-in idiom is complete and in Gurmukhi', () => {
  assert.equal(new Set(IDIOMS.map((idiom) => idiom.text)).size, 60);
  for (const { topic, text, result } of IDIOMS) {
    assert.ok(TOPICS.includes(topic), text);
    for (const punjabi of [result.pronunciation, result.literal, result.meanings[0].punjabi]) assert.ok(isGurmukhi(punjabi), `${text}: ${punjabi}`);
    assert.equal(result.meanings[0].examples.length, 2, text);
  }
});

test('the idiom of the day changes daily and never runs out', () => {
  const days = Array.from({ length: 60 }, (_, i) => idiomOfDay(addDays('2026-12-24', i)).text);
  assert.equal(new Set(days).size, 60);
  assert.ok(idiomOfDay('2026-01-01'));
  assert.ok(idiomOfDay('2030-06-01'));
});
