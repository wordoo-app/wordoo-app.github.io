import assert from 'node:assert/strict';
import { test } from 'node:test';

// A tiny stand-in for the browser's database.
const data = { entries: new Map(), settings: new Map() };
globalThis.indexedDB = { open() {
  const request = {};
  const transaction = (name) => {
    const tx = { objectStore: () => ({
      getAll: () => ({ result: [...data[name].values()] }),
      get: (key) => ({ result: data[name].get(key) }),
      put: (value, key) => { data[name].set(key ?? value.id, structuredClone(value)); },
      delete: (key) => { data[name].delete(key); },
    }) };
    setTimeout(() => tx.oncomplete());
    return tx;
  };
  setTimeout(() => { request.result = { transaction }; request.onsuccess(); });
  return request;
} };
const oldWord = { id: 'a', type: 'word', text: 'snappy', typed: 'snapy', tag: 'Song', starred: true, createdAt: 1, updatedAt: 1,
  card: { step: 2, due: '2026-12-30', last: '2026-12-23' },
  result: { pronunciation: 'ਸਨੈਪੀ', punjabi: 'ਤੇਜ਼', meaning: 'Quick', examples: ['Make it snappy.'] } };
const oldSentence = { id: 'b', type: 'sentence', text: 'ਕੱਲ੍ਹ ਮਿਲਦੇ ਹਾਂ', tag: 'Other', starred: false, createdAt: 2, updatedAt: 2, result: { natural: 'See you tomorrow.', casual: 'See ya tomorrow.', polite: 'I will see you tomorrow.' } };
data.entries.set('a', oldWord).set('b', oldSentence);

const store = await import('../site/js/store.js');
await store.load();

test('words from the first version keep everything', () => {
  const word = store.getEntry('a');
  assert.deepEqual(word.result.meanings, [{ punjabi: 'ਤੇਜ਼', meaning: 'Quick', examples: ['Make it snappy.'] }]);
  assert.deepEqual([word.card, word.starred, word.tag], [oldWord.card, true, 'Song']);
  assert.deepEqual(store.getEntry('b'), oldSentence);
  assert.equal(store.findLearned('Snapy').id, 'a');
});

test('a saved idiom is reviewed, a sentence is not', async () => {
  const result = { pronunciation: 'ਹੈਂਗ ਆਊਟ', meanings: [{ punjabi: 'ਵਿਹਲਾ ਸਮਾਂ ਬਿਤਾਉਣਾ', meaning: 'To spend free time.', examples: ['Let’s hang out.'] }] };
  const idiom = await store.addEntry({ type: 'idiom', text: 'hang out', result, fromApp: true });
  assert.ok(idiom.card);
  assert.equal((await store.addEntry({ type: 'idiom', text: 'Hang out', result })).id, idiom.id);
  await store.addMoreIdioms([{ topic: 'Friends', text: 'chill out', result }]);
});

test('a backup keeps every type, and an old backup still opens', async () => {
  await store.setKey?.('secret-key');
  const backup = store.exportData();
  const text = typeof backup === 'string' ? backup : JSON.stringify(backup);
  assert.ok(!text.includes('secret-key'));
  for (const id of ['a', 'b']) await store.removeEntry(id);
  await store.importData(text);
  assert.equal(store.getEntry('a').card.step, 2);
  await store.removeEntry('a');
  const old = { ...JSON.parse(text), version: 1, moreIdioms: undefined, entries: [oldWord, { ...oldWord, id: 'x', text: 'bad', result: {} }] };
  assert.equal(await store.importData(JSON.stringify(old)), 1);
  assert.equal(store.getEntry('a').result.meanings.length, 1);
  assert.equal(store.moreIdioms().length, 1);
});
