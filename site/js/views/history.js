import { dayKey, friendlyDate } from '../dates.js';
import { h, icon } from '../dom.js';
import { chips, entryRow, label, tabBar, topBar } from '../parts.js';
import { TAGS, entries } from '../store.js';

let filter = 'All';
let search = '';

function matches(entry) {
  if (filter === 'Starred' ? !entry.starred : filter !== 'All' && entry.tag !== filter) return false;
  const query = search.trim().toLowerCase();
  if (!query) return true;
  const { meaning, punjabi, natural, casual, polite } = entry.result;
  return [entry.text, meaning, punjabi, natural, casual, polite].some((text) => text?.toLowerCase().includes(query));
}

export function historyView() {
  const all = entries();
  const results = h('div', { class: 'stack' });
  function draw() {
    const groups = new Map();
    for (const entry of entries().filter(matches)) {
      const day = dayKey(new Date(entry.createdAt));
      groups.set(day, [...(groups.get(day) ?? []), entry]);
    }
    results.replaceChildren(...[...groups].map(([day, list]) => h('section', {}, label(friendlyDate(day)), h('ul', { class: 'list' }, list.map(entryRow)))));
    if (!groups.size) results.append(h('p', { class: 'muted' }, all.length ? 'No matches. Try another word or filter.' : 'Everything you look up or translate is saved here.'));
  }
  draw();
  return [topBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'History'), h('span', { class: 'muted' }, `${all.length} saved`)),
    h('div', { class: 'search' }, icon('search', 18), h('input', { type: 'search', 'aria-label': 'Search saved words', placeholder: 'Search words and sentences', value: search, oninput: (event) => { search = event.target.value; draw(); } })),
    h('div', { class: 'scroll-chips' }, chips(['All', 'Starred', ...TAGS], filter, (picked) => { filter = picked; draw(); }, 'Filter')),
    results), tabBar('History')];
}
