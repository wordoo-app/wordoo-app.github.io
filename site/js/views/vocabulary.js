import { h, icon, toast } from '../dom.js';
import { newWords } from '../gemini.js';
import { busy, errorBox, exampleLine, punjabi, speakButton, tabBar, todayButton, topBar } from '../parts.js';
import { addEntry, findLearned } from '../store.js';
import { dailyFive } from './daily.js';

const saveWord = ({ text, result }) => addEntry({ type: 'word', text, result, fromApp: true });

function wordRow(word) {
  const { text, result } = word;
  const [meaning] = result.meanings;
  const error = errorBox();
  return h('li', {}, h('details', {}, h('summary', {},
    h('div', {}, h('strong', {}, text), h('span', { lang: 'pa' }, meaning.punjabi)), speakButton(text, undefined, '', 18), icon('down')),
  h('div', { class: 'rule-open' }, punjabi(result.pronunciation, 'say'), h('p', {}, meaning.meaning),
    meaning.examples.map((example) => exampleLine(example, text)), error,
    h('div', { class: 'split' }, h('span'), todayButton(text, error, () => saveWord(word))))));
}

function saveAll(words, redraw) {
  const left = words.filter((word) => !findLearned(word.text));
  if (!left.length) return h('p', { class: 'right' }, icon('check', 18), `All ${words.length} are in your review`);
  const error = errorBox();
  const button = h('button', { type: 'button', class: 'button', onclick: () => busy(button, 'Saving…', error, async () => {
    for (const word of left) await saveWord(word);
    toast('Saved. First review tomorrow.');
    if (button.isConnected) redraw();
  }) }, left.length === words.length ? `Save all ${words.length} for review` : `Save the other ${left.length} for review`);
  return [button, error];
}

export const vocabularyView = () => [topBar(), h('main', {},
  h('div', { class: 'split' }, h('h1', {}, 'Vocabulary'), h('span', { class: 'muted' }, '5 new words a day')),
  dailyFive({ kind: 'words', type: 'word', row: wordRow, askMore: newWords, extra: saveAll })), tabBar('Vocabulary')];
