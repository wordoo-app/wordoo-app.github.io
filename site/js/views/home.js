import { addDays, dayKey, inSentence, longDate, toDate } from '../dates.js';
import { h } from '../dom.js';
import { idiomOfDay } from '../idioms.js';
import { entryRow, highlight, label, punjabi, speakButton, streakRow, tabBar, topBar } from '../parts.js';
import { dueWords, entries, hasCards, nextDueDay, streakCount, streakDays, wordOfDay } from '../store.js';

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

function idiomPanel() {
  const { text, result } = idiomOfDay(dayKey());
  const [meaning] = result.meanings;
  return h('section', { class: 'idiom-card' }, label('Idiom of the day'),
    h('div', { class: 'split' }, h('a', { href: '#/idioms' }, text), speakButton(text)),
    punjabi(meaning.punjabi), h('p', {}, meaning.examples[0]));
}

export function home() {
  const word = wordOfDay();
  const [meaning] = word?.result.meanings ?? [];
  // Rules and notes have their own screens.
  const latest = entries().filter((entry) => !['rule', 'note'].includes(entry.type));
  return [reviewPanel(), h('main', { class: 'home' },
    word ? h('section', { class: 'word-of-day' }, label('Word of the day'),
      h('div', { class: 'split' },
        h('a', { href: `#/entry/${word.id}`, class: 'headline' }, h('strong', {}, word.text), punjabi(word.result.pronunciation, 'say')),
        speakButton(word.text, undefined, 'soft')),
      punjabi(word.result.meanings.map((m) => m.punjabi).join(' · '), 'meaning'),
      meaning.examples[0] ? h('p', { class: 'muted' }, highlight(meaning.examples[0], word.text)) : '') : '',
    latest.length ? idiomPanel() : '',
    latest.length ? h('section', {}, h('div', { class: 'split' }, label('Added lately'), h('a', { class: 'small-link', href: '#/history' }, 'See all')),
      h('ul', { class: 'list' }, latest.slice(0, 3).map((entry) => entryRow(entry))))
      : h('section', { class: 'empty' }, h('h2', {}, 'Heard a new word?'), h('p', {}, 'Tap the + button and type it. Wordoo explains it in Punjabi, saves it, and brings it back until you remember it.')),
    latest.length ? '' : idiomPanel()),
  tabBar('Home')];
}
