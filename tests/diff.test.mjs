import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compare } from '../site/js/diff.js';

const changed = (list) => list.filter((piece) => piece.changed).map((piece) => piece.text);

test('finds the changed words and keeps both texts whole', () => {
  const before = 'Yesterday I go to market with my friend.\nWe buy many fruits.';
  const after = 'Yesterday I went to the market with my friend.\nWe bought a lot of fruit.';
  const [a, b] = compare(before, after);
  assert.deepEqual(changed(a), ['go', 'buy', 'many', 'fruits.']);
  assert.deepEqual(changed(b), ['went', 'the', 'bought', 'a', 'lot', 'of', 'fruit.']);
  assert.equal(a.map((p) => p.text).join(''), before);
  assert.equal(b.map((p) => p.text).join(''), after);
});

test('capital letters and commas are not mistakes', () => {
  assert.deepEqual(compare('i am fine', 'I am fine.').flatMap(changed), []);
});
