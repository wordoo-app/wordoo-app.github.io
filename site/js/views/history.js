import { h } from '../dom.js';
import { byDay, chips, entryRow, searchBox, segments, tabBar, topBar } from '../parts.js';
import { ofType } from '../store.js';

const TYPES = { Words: 'word', Translations: 'sentence', Idioms: 'idiom' };
const EMPTY = {
  Words: 'Tap the + button to look up a word. It is saved here.',
  Translations: 'Tap the + button and choose Translate. Your sentences are saved here.',
  Idioms: 'Save an idiom from the Idioms tab, or add one with the + button.',
};
let section = 'Words';
let filter = 'All';
let search = '';

function matches(entry) {
  if (filter === 'Starred' && !entry.starred) return false;
  const query = search.trim().toLowerCase();
  if (!query) return true;
  const { natural, casual, polite, meanings = [] } = entry.result;
  return [entry.text, natural, casual, polite, ...meanings.flatMap((m) => [m.punjabi, m.meaning])].some((text) => text?.toLowerCase().includes(query));
}

export function historyView() {
  const filters = chips(['All', 'Starred'], filter, (picked) => { filter = picked; draw(); }, 'Filter');
  const results = h('div', { class: 'stack' });
  const count = h('span', { class: 'muted' });

  function draw() {
    const all = ofType(TYPES[section]);
    const groups = byDay(all.filter(matches), entryRow);
    count.textContent = `${all.length} saved`;
    results.replaceChildren(...(groups.length ? groups : [h('p', { class: 'muted' }, all.length ? 'No matches. Try another word or filter.' : EMPTY[section])]));
  }

  function open(name) {
    section = name;
    draw();
  }

  open(section);
  return [topBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'History'), count),
    segments(Object.keys(TYPES), section, open),
    searchBox('Search in English or Punjabi', search, (value) => { search = value; draw(); }),
    filters, results), tabBar('History')];
}
