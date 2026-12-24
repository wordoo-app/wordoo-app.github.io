import { dayKey } from '../dates.js';
import { h, icon, toast } from '../dom.js';
import { newIdioms } from '../gemini.js';
import { IDIOMS, TOPICS, idiomOfDay } from '../idioms.js';
import { busy, chips, errorBox, exampleLine, label, punjabi, speakButton, tabBar, todayButton, topBar } from '../parts.js';
import { addEntry, addMoreIdioms, findLearned, getKey, moreIdioms, normal, ofType } from '../store.js';

let filter = 'All';
let fresh = []; // Just suggested by Gemini, shown first until the app is closed.

function idiomRow({ topic, text, result }, open, onsave) {
  const error = errorBox();
  const [first] = result.meanings;
  const save = async () => {
    const entry = await addEntry({ type: 'idiom', text, result, fromApp: true });
    onsave();
    return entry;
  };
  return h('li', {}, h('details', { open }, h('summary', {},
    h('div', {}, h('strong', {}, text), h('span', { lang: 'pa' }, result.meanings.map((m) => m.punjabi).join(' · '))),
    findLearned(text) && !open ? h('span', { class: 'row-tag' }, 'Saved') : '', icon('down')),
  h('div', { class: 'idiom-open' },
    h('div', { class: 'split' }, h('p', {}, first.meaning), speakButton(text, undefined, '', 18)),
    result.literal ? h('p', { class: 'amber' }, 'Word by word: ', h('span', { lang: 'pa' }, result.literal)) : '',
    result.meanings.flatMap((m) => m.examples).slice(0, 3).map((example) => exampleLine(example, text)),
    error,
    h('div', { class: 'split amber' }, h('span', {}, result.use ?? topic ?? ''), todayButton(text, error, save)))));
}

export function idiomsView() {
  const today = idiomOfDay(dayKey());
  const mine = () => ofType('idiom').filter((entry) => !entry.fromApp);
  const results = h('div', { class: 'stack idioms' });
  const error = errorBox();
  const count = h('span', { class: 'muted' });
  const showCount = () => { count.textContent = `${ofType('idiom').length} saved`; };

  const group = (name, list, openFirst) => (list.length ? h('section', {}, label(name), h('ul', { class: 'list' }, list.map((idiom, i) => idiomRow(idiom, openFirst && i === 0, showCount)))) : '');

  function draw() {
    const suggested = [...moreIdioms(), ...IDIOMS];
    const own = mine().filter((entry) => !suggested.some((idiom) => normal(idiom.text) === normal(entry.text)));
    const freshNames = new Set(fresh.map((idiom) => idiom.text));
    let groups;
    if (filter === 'Saved') groups = [group('Saved', ofType('idiom'))];
    else if (filter === 'Added by me') groups = [group('Added by me', mine())];
    else if (filter !== 'All') groups = [group(filter, suggested.filter((idiom) => idiom.topic === filter))];
    else {
      groups = [group('New for you', fresh, true), group('New today', [today], !fresh.length), group('Added by me', own),
        ...TOPICS.map((topic) => group(topic, suggested.filter((idiom) => idiom.topic === topic && idiom.text !== today.text && !freshNames.has(idiom.text))))];
    }
    const shown = groups.filter(Boolean);
    results.replaceChildren(...(shown.length ? shown : [h('p', { class: 'muted' }, filter === 'Saved' ? 'Open an idiom and tap “Save to today”. It joins your daily review.' : 'Heard an idiom? Tap the + button and type it.')]));
  }

  const more = h('button', { type: 'button', class: 'button outline', onclick: () => busy(more, 'Asking Gemini…', error, async () => {
    const known = [...IDIOMS, ...moreIdioms(), ...ofType('idiom')].map((idiom) => idiom.text);
    const names = new Set(known.map(normal));
    const found = (await newIdioms(getKey(), known)).filter((idiom) => !names.has(normal(idiom.text)) && names.add(normal(idiom.text)));
    if (!found.length) throw Object.assign(new Error('Gemini sent only idioms you already have. Try again.'), { kind: 'bad' });
    await addMoreIdioms(found);
    fresh = found;
    filter = 'All';
    if (results.isConnected) window.dispatchEvent(new Event('wordoo:refresh'));
    toast(`${found.length} new ${found.length === 1 ? 'idiom' : 'idioms'} added`);
  }) }, 'Show me 5 new idioms');

  draw();
  showCount();
  return [topBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'Idioms'), count),
    h('div', { class: 'scroll-chips' }, chips(['All', 'Saved', 'Added by me', ...TOPICS], filter, (picked) => { filter = picked; draw(); }, 'Filter')),
    h('div', { class: 'stack more-idioms' }, more, error), results), tabBar('Idioms')];
}
