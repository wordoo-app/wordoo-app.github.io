import { dayKey, inSentence } from '../dates.js';
import { h, icon, toast } from '../dom.js';
import { backBar, highlight, label, punjabi, speakButton, starButton, tabBar, tagChips, translationList } from '../parts.js';
import { getEntry, removeEntry, restoreEntry, setLastTag, updateEntry } from '../store.js';

function wordBody(entry) {
  const { meaning, pronunciation, punjabi: punjabiMeaning, examples } = entry.result;
  return [
    h('section', { class: 'split word-head' }, h('div', {}, h('h1', {}, entry.text), punjabi(pronunciation, 'say')), speakButton(entry.text, undefined, 'solid', 22)),
    h('section', { class: 'band' }, punjabi(punjabiMeaning, 'meaning'), h('p', {}, meaning)),
    h('section', {}, label('How Americans use it'), h('ul', { class: 'list examples' }, examples.map((example) =>
      h('li', {}, h('span', {}, highlight(example, entry.text)), speakButton(example, 'Listen to this sentence', '', 18))))),
  ];
}

export function entryView(id) {
  const entry = getEntry(id);
  if (!entry) return [backBar(), h('main', {}, h('h1', {}, 'Not found'), h('p', {}, 'This word is not on this phone.')), tabBar()];

  async function remove() {
    const removed = await removeEntry(id);
    location.replace('#/history');
    toast('Deleted', { label: 'Undo', run: async () => { await restoreEntry(removed); window.dispatchEvent(new Event('wordoo:refresh')); } });
  }

  const today = dayKey();
  const saved = `Saved ${inSentence(dayKey(new Date(entry.createdAt)))}.`;
  const next = entry.card ? ` Next review ${inSentence(entry.card.due < today ? today : entry.card.due)}.` : '';
  return [backBar(starButton(entry)), h('main', { class: 'entry' },
    entry.type === 'word' ? wordBody(entry) : [h('section', { class: 'original' }, h('h1', { class: 'label' }, 'You typed'), punjabi(entry.text)), translationList(entry.result)],
    h('section', { class: 'field' }, label('Where you heard it'), tagChips(entry.tag, async (tag) => { await updateEntry(id, { tag }); await setLastTag(tag); })),
    h('div', { class: 'split saved' }, h('span', { class: 'saved-note' }, icon('check', 18), saved + next), h('button', { type: 'button', class: 'text-button', onclick: remove }, 'Delete'))),
  tabBar()];
}
