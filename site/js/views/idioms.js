import { h, icon } from '../dom.js';
import { newIdioms } from '../gemini.js';
import { byDay, errorBox, exampleLine, segments, speakButton, tabBar, todayButton, topBar } from '../parts.js';
import { addEntry, ofType } from '../store.js';
import { dailyFive } from './daily.js';

const SECTIONS = ['Daily 5', 'My idioms'];
let section = SECTIONS[0];

function idiomRow({ text, result }) {
  const error = errorBox();
  return h('li', {}, h('details', {}, h('summary', {},
    h('div', {}, h('strong', {}, text), h('span', { lang: 'pa' }, result.meanings.map((m) => m.punjabi).join(' · '))), icon('down')),
  h('div', { class: 'idiom-open' },
    h('div', { class: 'split' }, h('p', {}, result.meanings[0].meaning), speakButton(text, undefined, '', 18)),
    result.literal ? h('p', { class: 'amber' }, 'Word by word: ', h('span', { lang: 'pa' }, result.literal)) : '',
    result.meanings.flatMap((m) => m.examples).slice(0, 3).map((example) => exampleLine(example, text)),
    error,
    h('div', { class: 'split amber' }, h('span', {}, result.use ?? ''), todayButton(text, error, () => addEntry({ type: 'idiom', text, result, fromApp: true }))))));
}

export function idiomsView() {
  const box = h('div', {});
  function open(name) {
    section = name;
    if (section === SECTIONS[0]) return box.replaceChildren(dailyFive({ kind: 'idioms', type: 'idiom', row: idiomRow, askMore: newIdioms }));
    const mine = ofType('idiom');
    box.replaceChildren(h('div', { class: 'stack daily' }, mine.length ? byDay(mine, idiomRow)
      : h('p', { class: 'muted' }, 'Open an idiom and tap “Save to today”, or add one you heard with the + button.')));
  }
  open(section);
  return [topBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'Idioms'), h('span', { class: 'muted' }, '5 idioms a day')),
    segments(SECTIONS, section, open), box), tabBar('Idioms')];
}
