import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { checkAnswer, correctText, explainRule, hear, isGurmukhi, lookUp, newIdioms, newWords, wordExtras } from '../site/js/gemini.js';

Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });
const say = 'ਵਿੰਗ ਇਟ';
const meaning = { punjabi: 'ਬਿਨਾਂ ਤਿਆਰੀ ਕੰਮ ਚਲਾਉਣਾ', meaning: 'To do something without planning.', examples: ["I'll wing it."] };
const good = { found: true, kind: 'idiom', word: 'wing it', pronunciation: say, meanings: [meaning], literal: 'ਇਸ ਨੂੰ ਖੰਭ ਲਾਉਣਾ', use: 'With friends' };
const hindi = { ...good, meanings: [meaning, { ...meaning, punjabi: 'तैयारी के बिना' }] };
let replies, asked;
beforeEach(() => {
  asked = 0;
  globalThis.fetch = async () => {
    const reply = replies[Math.min(asked, replies.length - 1)];
    asked += 1;
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }));
  };
});

test('knows Gurmukhi from Hindi letters', () => {
  assert.ok(isGurmukhi('ਸ਼ੱਕੀ, ਜਿਸ ’ਤੇ ਭਰੋਸਾ ਨਾ ਹੋਵੇ।'));
  for (const text of ['वलह इग', 'ਵਿੰਗ इट', 'wing it', '', undefined]) assert.ok(!isGurmukhi(text));
});

test('an answer in Hindi letters is thrown away and the next model is asked', async () => {
  replies = [hindi, good];
  assert.equal((await lookUp('key', 'wing it')).result.meanings[0].punjabi, meaning.punjabi);
  assert.equal(asked, 2);
});

test('if every model answers in Hindi letters, nothing is saved', async () => {
  replies = [hindi];
  await assert.rejects(lookUp('key', 'wing it'), { kind: 'bad' });
});

test('an unknown word is reported at once', async () => {
  replies = [{ found: false }];
  await assert.rejects(lookUp('key', 'zzqq'), { kind: 'notfound' });
  assert.equal(asked, 1);
});

const reply = (body, status = 200) => new Response(JSON.stringify(status === 200
  ? { candidates: [{ content: { parts: [{ text: JSON.stringify(body) }] } }] } : {}), { status });

test('a silent model does not hold up the answer', async () => {
  const models = [];
  globalThis.fetch = (url, { signal }) => {
    models.push(url);
    if (models.length > 1) return Promise.resolve(reply(good));
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('stopped'))));
  };
  const started = Date.now();
  await lookUp('key', 'wing it');
  assert.ok(Date.now() - started < 7000);
  assert.equal(models.length, 2);
});

test('a model that is over its limit is asked last next time', async () => {
  const models = [];
  globalThis.fetch = async (url) => {
    models.push(url.match(/models\/(.*):/)[1]);
    return models.length === 1 ? reply(null, 429) : reply(good);
  };
  await lookUp('key', 'wing it');
  await lookUp('key', 'wing it');
  assert.equal(models.length, 3);
  assert.notEqual(models[2], models[0]);
});

test('a word keeps all its meanings, and an idiom is recognised', async () => {
  replies = [{ ...good, kind: 'word', word: 'snappy', meanings: [meaning, { ...meaning, meaning: 'Stylish' }] }];
  const word = await lookUp('key', 'snappy');
  assert.equal(word.type, 'word');
  assert.deepEqual(word.result.meanings.map((m) => m.meaning), [meaning.meaning, 'Stylish']);
  assert.equal(word.result.literal, undefined);
  asked = 0;
  replies = [good];
  const idiom = await lookUp('key', 'wing it');
  assert.equal(idiom.type, 'idiom');
  assert.equal(idiom.result.literal, good.literal);
});

test('a single word is never saved as an idiom', async () => {
  replies = [{ ...good, word: 'snappy' }];
  assert.equal((await lookUp('key', 'snappy')).type, 'word');
});

test('similar words, forms and new idioms are read', async () => {
  const item = { word: 'quick', punjabi: 'ਤੇਜ਼' };
  replies = [{ similar: [{ ...item, group: 1, note: 'Everyday word.' }], opposite: [], forms: [{ ...item, kind: 'Adjective', example: 'Be quick.' }] }];
  assert.equal((await wordExtras('key', 'snappy', [meaning])).similar[0].word, 'quick');
  asked = 0;
  replies = [{ idioms: [{ topic: 'Work', text: 'wing it', pronunciation: say, literal: good.literal, use: 'At work', ...meaning }] }];
  assert.deepEqual((await newIdioms('key', []))[0].result.meanings, [meaning]);
  asked = 0;
  replies = [{ words: [{ text: 'quirky', pronunciation: say, ...meaning }] }];
  assert.equal((await newWords('key', []))[0].text, 'quirky');
});

test('a grammar rule is read, and Hindi letters are refused', async () => {
  const rule = { found: true, title: 'ought to', topic: 'Helping words', summary: 'ਚਾਹੀਦਾ ਹੈ', parts: [{ title: 'ought to', punjabi: 'ਸਲਾਹ', example: 'You ought to rest.' }], wrong: 'You ought rest.', right: 'You ought to rest.' };
  replies = [{ ...rule, summary: 'चाहिए' }, rule];
  const { text, result } = await explainRule('key', 'ought to');
  assert.equal(text, 'ought to');
  assert.equal(result.summary, rule.summary);
  assert.equal(asked, 2);
});

test('sentences are checked by the smarter model, and a reason in Hindi letters is refused', async () => {
  const models = [];
  const wrong = { meaningRight: true, sentences: [{ right: false, corrected: 'My day is hectic.', why: 'ਬੰਦੇ ਲਈ ਨਹੀਂ।', natural: 'What a hectic day!' }] };
  replies = [{ ...wrong, sentences: [{ ...wrong.sentences[0], why: 'गलत' }] }, { ...wrong, sentences: [] }, wrong];
  const answer = globalThis.fetch;
  globalThis.fetch = (url, options) => { models.push(url.match(/models\/(.*):/)[1]); return answer(url, options); };
  const item = { type: 'word', text: 'hectic', result: { meanings: [meaning] } };
  assert.deepEqual(await checkAnswer('key', item, 'busy', [{ use: 'hectic', sentence: 'I am hectic.' }]), wrong);
  assert.equal(models.length, 3);
});

test('a text and a recording are read', async () => {
  const mistake = { wrong: 'I go', right: 'I went', rule: 'Past tense', why: 'ਕੱਲ੍ਹ ਦੀ ਗੱਲ ਹੈ।' };
  replies = [{ mistakes: [mistake], corrected: 'I went. ' }];
  assert.deepEqual(await correctText('key', 'I go.'), { corrected: 'I went.', mistakes: [mistake] });
  let sent;
  globalThis.fetch = async (url, { body }) => { sent = JSON.parse(body); return reply({ text: 'yesterday I go' }); };
  assert.equal(await hear('key', 'audio/webm', 'AAAA'), 'yesterday I go');
  assert.deepEqual(sent.contents[0].parts, [{ inlineData: { mimeType: 'audio/webm', data: 'AAAA' } }]);
  globalThis.fetch = async () => reply({ text: '' });
  await assert.rejects(hear('key', 'audio/webm', 'AAAA'), { kind: 'notfound' });
});
