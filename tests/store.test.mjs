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
  assert.deepEqual([word.card, word.starred], [oldWord.card, true]);
  assert.deepEqual(store.getEntry('b'), oldSentence);
  assert.equal(store.findLearned('Snapy').id, 'a');
});

test('a saved idiom is reviewed, a sentence is not', async () => {
  const result = { pronunciation: 'ਹੈਂਗ ਆਊਟ', meanings: [{ punjabi: 'ਵਿਹਲਾ ਸਮਾਂ ਬਿਤਾਉਣਾ', meaning: 'To spend free time.', examples: ['Let’s hang out.'] }] };
  const idiom = await store.addEntry({ type: 'idiom', text: 'hang out', result, fromApp: true });
  assert.ok(idiom.card);
  assert.equal((await store.addEntry({ type: 'idiom', text: 'Hang out', result })).id, idiom.id);
  await store.addDailyItems('idioms', [{ topic: 'Friends', text: 'chill out', result }]);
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
  assert.equal(store.dailyItems('idioms').length, 61);
});

test('rules and notes are kept, backed up, and never reviewed', async () => {
  const { RULES } = await import('../site/js/grammar.js');
  const due = store.dueWords().length;
  const rule = await store.addEntry({ type: 'rule', text: RULES[0].text, result: { topic: RULES[0].topic, ...RULES[0].result } });
  const note = await store.addEntry({ type: 'note', text: 'Toy boat, toy boat.', result: { kind: 'Tongue twister' } });
  assert.equal(rule.card, undefined);
  assert.equal(store.dueWords().length, due);
  assert.equal(store.findLearned('Toy boat, toy boat'), undefined);
  const backup = store.exportData();
  await store.removeEntry(rule.id);
  await store.removeEntry(note.id);
  assert.equal(await store.importData(backup), 2);
  assert.equal(store.ofType('note')[0].text, note.text);
  const broken = JSON.stringify({ app: 'wordoo', entries: [{ ...note, id: 'n2', text: 'x', result: { kind: '?' } }, { ...rule, id: 'r2', text: 'y', result: {} }] });
  assert.equal(await store.importData(broken), 0);
});

test('history remembers each day something was looked at', async () => {
  const { RULES } = await import('../site/js/grammar.js');
  const rule = RULES[1];
  const seen = await store.seeRule(rule);
  assert.equal(seen.seenOnly, true);
  assert.ok(!store.myRules().some((r) => r.id === seen.id));
  assert.equal((await store.keepRule(rule, true)).id, seen.id);
  assert.ok(store.myRules().some((r) => r.id === seen.id));
  await store.seeRule(rule);
  assert.equal(store.getEntry(seen.id).seenOnly, false);
  assert.equal(store.seenTimes(store.getEntry(seen.id)).length, 1);

  // Something added long ago and looked up again today is shown on both days, once each.
  const before = store.getEntry('a');
  assert.ok(!store.isSeenToday(before));
  await store.addEntry({ type: 'word', text: 'snappy', result: before.result });
  await store.addEntry({ type: 'word', text: 'snappy', result: before.result });
  assert.equal(store.seenTimes(store.getEntry('a')).length, 2);
  assert.deepEqual(store.getEntry('a').card, before.card);

  const backup = store.exportData();
  await store.removeEntry('a');
  await store.importData(backup);
  assert.equal(store.seenTimes(store.getEntry('a')).length, 2);
});

test('each day has its own five, and none is skipped', async () => {
  const RealDate = Date;
  const setDay = (day) => { globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [`${day}T12:00:00`])); } }; };
  try {
    setDay('2027-03-01');
    const first = store.todayPage('words');
    assert.equal(store.todayPage('words'), first);
    assert.equal(store.pageItems('words', first).length, 5);
    setDay('2027-03-09'); // eight days later, but only one page further
    assert.equal(store.todayPage('words'), first + 1);
    for (let day = 10; day < 32; day += 1) { setDay(`2027-03-${day}`); store.todayPage('words'); }
    assert.equal(store.todayPage('words'), 20);
    assert.deepEqual(store.pageItems('words', 20), []);
    assert.ok(store.itemOfDay('words').text);
    const [known] = store.dailyItems('words');
    assert.equal(await store.addDailyItems('words', [known, { ...known, text: 'quirky' }]), 1);
    assert.equal(store.itemOfDay('words').text, 'quirky');
    const backup = JSON.parse(store.exportData());
    assert.equal(backup.moreWords.length, 1);
    assert.equal(backup.daily.words, 20);
  } finally { globalThis.Date = RealDate; }
});

test('tests remember what was right and wrong, and are in the backup', async () => {
  const first = await store.startTest();
  assert.ok(first.length > 0);
  assert.ok(first.every((entry) => ['word', 'idiom', 'rule'].includes(entry.type)));
  const before = store.testProgress().done;
  await store.recordTest(first[0].id, true);
  assert.equal(store.testProgress().done, before + 1);
  if (first[1]) assert.equal((await store.recordTest(first[1].id, false)).test.need, 2);
  const mistake = { wrong: 'I go', right: 'I went', rule: 'Past tense', why: 'ਕੱਲ੍ਹ' };
  await store.addText('I go.', { corrected: 'I went.', mistakes: [mistake] });
  const backup = JSON.parse(store.exportData());
  assert.equal(backup.tests.count, 1);
  assert.ok(backup.entries.find((entry) => entry.id === first[0].id).test);
  const copy = { ...backup.entries.find((entry) => entry.type === 'text'), id: 'copy', text: 'I go now.' };
  backup.entries = [copy, { ...copy, id: 'bad', text: 'x', result: { corrected: 'x' } }];
  assert.equal(await store.importData(JSON.stringify(backup)), 1);
});
