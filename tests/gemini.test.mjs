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
