import { h } from '../dom.js';
import { byDay, chips, entryRow, searchBox, tabBar, topBar } from '../parts.js';
import { entries, seenTimes } from '../store.js';

const TYPES = { Words: 'word', Idioms: 'idiom', Grammar: 'rule', Translations: 'sentence', 'My texts': 'text' };
const EMPTY = {
  All: 'Everything you look up or save is kept here, day by day. Tap the + button to start.',
  Words: 'Look up a word with the + button, or save one from Vocabulary.',
  Idioms: 'Look up an idiom with the + button, or open one in Idioms and tap “Save to today”.',
  Grammar: 'Open a rule in the Grammar tab. It comes here by itself.',
  Translations: 'Tap the + button and choose Translate. Your sentences are saved here.',
  'My texts': 'Write or speak your own text in Test yourself on Home. It is saved here with its corrections.',
  Starred: 'Tap the star next to anything you want to find quickly.',
};
let filter = 'All';
let search = '';

function isListed(entry) {
  if (filter === 'Starred') return entry.starred;
  return filter === 'All' || entry.type === TYPES[filter];
}

function matches({ text, result }) {
  const query = search.trim().toLowerCase();
  const { natural, casual, polite, summary, corrected, meanings = [], parts = [] } = result;
  return [text, corrected, natural, casual, polite, summary, ...[...meanings, ...parts].flatMap((m) => [m.punjabi, m.meaning, m.title])].some((value) => value?.toLowerCase().includes(query));
}

export function historyView() {
  const results = h('div', { class: 'stack' });
  const count = h('span', { class: 'muted' });

  function draw() {
    // Notes have their own history inside Notes.
    const listed = entries().filter((entry) => entry.type !== 'note' && isListed(entry));
    const mixed = ['All', 'Starred'].includes(filter);
    const groups = byDay(listed.filter(matches), (entry) => entryRow(entry, mixed), seenTimes);
    count.textContent = `${listed.length} ${listed.length === 1 ? 'item' : 'items'}`;
    results.replaceChildren(...(groups.length ? groups : [h('p', { class: 'muted' }, listed.length ? 'No matches. Try another word or filter.' : EMPTY[filter])]));
  }

  draw();
  return [topBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'History'), count),
    searchBox('Search in English or Punjabi', search, (value) => { search = value; draw(); }),
    h('div', { class: 'scroll-chips' }, chips(['All', ...Object.keys(TYPES), 'Starred'], filter, (picked) => { filter = picked; draw(); }, 'Filter')),
    results), tabBar('History')];
}
