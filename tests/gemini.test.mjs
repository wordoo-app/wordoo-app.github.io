import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { isGurmukhi, lookUp } from '../site/js/gemini.js';

Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });
const good = { found: true, word: 'wing it', meaning: 'To do something without planning.', pronunciation: 'ਵਿੰਗ ਇਟ', punjabi: 'ਬਿਨਾਂ ਤਿਆਰੀ ਕੰਮ ਚਲਾਉਣਾ', examples: ["I'll wing it."] };
const hindi = { ...good, pronunciation: 'वलह इग', punjabi: 'तैयरी तॉर डलवस कनव है करनस तले' };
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
  assert.equal((await lookUp('key', 'wing it')).punjabi, good.punjabi);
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
  assert.ok(Date.now() - started < 6000);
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
