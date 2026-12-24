import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afterAnswer, isDone, pickTest } from '../site/js/picker.js';

const pool = (words, idioms, rules) => [['word', words], ['idiom', idioms], ['rule', rules]]
  .flatMap(([type, count]) => Array.from({ length: count }, (_, i) => ({ id: `${type}${i}`, type })));

// Takes tests until the round is over. "isWrong" says which answers are wrong.
function play(items, isWrong) {
  const tests = [];
  while (!items.every((item) => isDone(item, 1))) {
    const number = tests.length + 1;
    assert.ok(number < 200, 'the round never ends');
    const picked = pickTest(items, number, 1);
    assert.equal(new Set(picked).size, Math.min(5, items.length));
    for (const item of picked) item.test = afterAnswer(item, !isWrong(item, number), number, 1);
    tests.push(picked.map((item) => item.id));
  }
  return tests;
}

test('words, idioms and grammar are mixed, and nothing is left out', () => {
  const items = pool(20, 10, 10);
  const tests = play(items, () => false);
  assert.equal(tests.length, 8);
  assert.equal(new Set(tests.flat()).size, 40);
  assert.deepEqual(new Set(tests[0].map((id) => id.replace(/\d/g, ''))), new Set(['word', 'idiom', 'rule']));
});

test('a wrong one skips the next test, comes back soon, and comes more often', () => {
  for (let run = 0; run < 50; run += 1) {
    const missed = new Set();
    const tests = play(pool(40, 10, 10), (item) => {
      if (missed.size >= 2 || missed.has(item.id)) return false;
      return missed.add(item.id);
    });
    for (const id of missed) {
      const asked = tests.flatMap((ids, i) => (ids.includes(id) ? [i] : []));
      assert.ok(asked.length >= 3, 'asked again until it is right twice');
      assert.ok(asked[1] - asked[0] >= 2 && asked[1] - asked[0] <= 3, `came back after ${asked[1] - asked[0]} tests`);
    }
    tests.slice(1).forEach((ids, i) => assert.ok(!ids.some((id) => tests[i].includes(id)), 'nothing comes twice in a row'));
  }
});

test('a new round brings everything back', () => {
  const items = pool(10, 0, 0);
  const tests = play(items, () => false);
  const next = pickTest(items, tests.length + 1, 2);
  assert.equal(next.length, 5);
  assert.ok(!next.some((item) => tests.at(-1).includes(item.id)));
});

test('a few words still make a small test', () => {
  assert.equal(pickTest(pool(3, 0, 0), 1, 1).length, 3);
  assert.equal(pickTest([], 1, 1).length, 0);
});
