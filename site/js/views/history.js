import { dayKey, friendlyDate } from '../dates.js';
import { h, icon } from '../dom.js';
import { chips, entryRow, label, segments, tabBar, topBar } from '../parts.js';
import { TAGS, ofType } from '../store.js';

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
  if (filter === 'Starred' ? !entry.starred : filter !== 'All' && entry.tag !== filter) return false;
  const query = search.trim().toLowerCase();
  if (!query) return true;
  const { natural, casual, polite, meanings = [] } = entry.result;
  return [entry.text, natural, casual, polite, ...meanings.flatMap((m) => [m.punjabi, m.meaning])].some((text) => text?.toLowerCase().includes(query));
}

export function historyView() {
  const filters = h('div', { class: 'scroll-chips' });
  const results = h('div', { class: 'stack' });
  const count = h('span', { class: 'muted' });

  function draw() {
    const all = ofType(TYPES[section]);
    const groups = new Map();
    for (const entry of all.filter(matches)) {
      const day = dayKey(new Date(entry.createdAt));
      groups.set(day, [...(groups.get(day) ?? []), entry]);
    }
    count.textContent = `${all.length} saved`;
    results.replaceChildren(...[...groups].map(([day, list]) => h('section', {}, label(friendlyDate(day)), h('ul', { class: 'list' }, list.map(entryRow)))));
    if (!groups.size) results.append(h('p', { class: 'muted' }, all.length ? 'No matches. Try another word or filter.' : EMPTY[section]));
  }

  function open(name) {
    section = name;
    // Only words have a place where they were heard.
    const options = ['All', 'Starred', ...(name === 'Words' ? TAGS : [])];
    if (!options.includes(filter)) filter = 'All';
    filters.replaceChildren(chips(options, filter, (picked) => { filter = picked; draw(); }, 'Filter'));
    draw();
  }

  open(section);
  return [topBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'History'), count),
    segments(Object.keys(TYPES), section, open),
    h('div', { class: 'search' }, icon('search', 18), h('input', { type: 'search', 'aria-label': 'Search', placeholder: 'Search in English or Punjabi', value: search, oninput: (event) => { search = event.target.value; draw(); } })),
    filters, results), tabBar('History')];
}
