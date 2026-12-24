import { addDays, dayKey, inSentence, longDate, toDate } from '../dates.js';
import { h, icon } from '../dom.js';
import { entryRow, exampleLine, label, streakRow, tabBar, topBar } from '../parts.js';
import { dueWords, entries, hasCards, itemOfDay, nextDueDay, streakCount, streakDays } from '../store.js';

export function weekDays(count = 7) {
  const today = dayKey();
  const done = streakDays();
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(today, i - count + 1);
    return { letter: toDate(day).toLocaleDateString('en-US', { weekday: 'narrow' }), kind: done[day] ?? (day === today ? 'today' : 'none') };
  });
}

function reviewPanel() {
  const today = dayKey();
  const due = dueWords().length;
  const streak = streakCount();
  const doneToday = streakDays()[today] === 'done';
  let title = 'Add your first word';
  if (due) title = `${due} ${due === 1 ? 'word' : 'words'} to review`;
  else if (hasCards()) title = doneToday ? 'All done for today' : 'Nothing to review today';
  let hint = 'Review a word to start a streak';
  if (doneToday) hint = 'Today is done';
  else if (due && streak) hint = `Review today to make it ${streak + 1}`;
  else if (nextDueDay() && !due) hint = `Next review ${inSentence(nextDueDay())}`;
  const week = weekDays();
  const total = week.filter((d) => d.kind === 'done').length;
  return h('div', { class: 'panel' },
    topBar(),
    h('div', { class: 'panel-body' },
      h('div', { class: 'split' },
        h('div', {}, h('h1', {}, title), h('p', {}, longDate(today))),
        due ? h('a', { class: 'button light', href: '#/review' }, 'Start') : ''),
      h('div', { class: 'split panel-streak' },
        h('p', {}, h('strong', {}, streak ? `${streak}-day streak` : 'No streak yet'), h('br'), hint),
        streakRow(week, 1, `${total} review days in the last 7 days`))));
}

// Only the English and the Punjabi. The sentence opens with a tap.
function dayRow(name, { text, result }) {
  const [meaning] = result.meanings;
  return h('li', {}, h('details', {}, h('summary', {},
    h('div', {}, h('h2', { class: 'label' }, name), h('strong', {}, text), h('span', { lang: 'pa' }, meaning.punjabi)), icon('down')),
  exampleLine(meaning.examples[0], text)));
}

export function home() {
  // Rules, notes and own texts have their own screens.
  const latest = entries().filter((entry) => !['rule', 'note', 'text'].includes(entry.type));
  return [reviewPanel(), h('main', { class: 'home' },
    h('ul', { class: 'list day-list' }, dayRow('Word of the day', itemOfDay('words')), dayRow('Idiom of the day', itemOfDay('idioms'))),
    h('section', { class: 'band-card split' }, h('div', {}, h('h2', {}, 'Test yourself'), h('p', { class: 'muted' }, 'As many times as you like')), h('a', { class: 'button outline', href: '#/test' }, 'Open')),
    latest.length ? h('section', {}, h('div', { class: 'split' }, label('Added lately'), h('a', { class: 'small-link', href: '#/history' }, 'See all')),
      h('ul', { class: 'list' }, latest.slice(0, 3).map((entry) => entryRow(entry))))
      : h('section', { class: 'empty' }, h('h2', {}, 'Heard a new word?'), h('p', {}, 'Tap the + button and type it. Wordoo explains it in Punjabi, saves it, and brings it back until you remember it.'))),
  tabBar('Home')];
}
