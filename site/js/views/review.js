import { dayKey, inSentence } from '../dates.js';
import { h } from '../dom.js';
import { highlight, iconButton, punjabi, speakButton, streakRow, tabBar, topBar } from '../parts.js';
import { nextInterval } from '../srs.js';
import { answerWord, dueWords, getEntry, nextDueDay, streakCount } from '../store.js';
import { weekDays } from './home.js';

// The session lives here so opening another screen does not lose your place.
let session = null;
const leave = () => { location.hash = '#/'; };

function nothingDue() {
  const next = nextDueDay();
  return [topBar(), h('main', {}, h('h1', {}, 'Review'), h('section', { class: 'empty' },
    h('h2', {}, next ? 'You are all caught up' : 'No words yet'),
    h('p', {}, next ? `Your next words come back ${inSentence(next)}.` : 'Tap the + button to add a word. It comes back here tomorrow.'))), tabBar('Review')];
}

function finished() {
  const { ids, knew } = session;
  const forgot = ids.length - knew;
  const streak = streakCount();
  session = null;
  const message = forgot ? `You knew ${knew} of ${ids.length} words today. The other ${forgot === 1 ? 'one comes' : `${forgot} come`} back tomorrow.`
    : `You knew ${ids.length === 1 ? 'your word' : `all ${ids.length} words`} today.`;
  return [h('main', { class: 'finished' }, h('div', { class: 'finished-body' }, streakRow(weekDays(6), 2.2, 'Your last 6 days'),
    h('div', {}, h('h1', {}, streak === 1 ? 'Day 1. Good start.' : `${streak} days in a row`), h('p', {}, message))),
  h('a', { class: 'button light', href: '#/' }, 'Done'))];
}

export function reviewView(redraw) {
  if (session && session.day !== dayKey()) session = null;
  if (session) {
    // Skip words deleted since the session started.
    session.ids = session.ids.filter((id, i) => i < session.index || getEntry(id));
  } else {
    const due = dueWords();
    if (!due.length) return nothingDue();
    session = { day: dayKey(), ids: due.map((entry) => entry.id), index: 0, knew: 0, flipped: false };
  }
  if (session.index >= session.ids.length) {
    if (session.index) return finished();
    session = null;
    return nothingDue();
  }

  const { ids, index, flipped } = session;
  const entry = getEntry(ids[index]);
  const { result, card } = entry;
  const flip = () => { session.flipped = true; redraw(); };
  let answering = false;
  async function answer(knew) {
    if (answering) return;
    answering = true;
    await answerWord(entry.id, knew);
    session.index += 1;
    session.knew += knew ? 1 : 0;
    session.flipped = false;
    redraw();
  }

  const header = h('header', { class: 'bar review-bar' }, iconButton('close', 'Stop review', leave),
    h('progress', { max: ids.length, value: String(index), 'aria-label': 'Review progress' }), h('span', {}, `${index + 1} of ${ids.length}`));
  if (!flipped) {
    return [header, h('main', { class: 'review' }, h('div', { class: 'deck' }, h('button', { type: 'button', class: 'card question', onclick: flip },
      h('span', { class: 'muted' }, 'Do you remember this one?'), h('strong', {}, entry.text), h('span', { class: 'hint' }, 'Tap the card to flip it'))))];
  }
  const days = nextInterval(card);
  return [header, h('main', { class: 'review' },
    h('div', { class: 'deck' }, h('section', { class: 'card answer' },
      h('div', { class: 'split' }, h('div', {}, h('h1', {}, entry.text), punjabi(result.pronunciation, 'say')), speakButton(entry.text, undefined, 'soft')),
      h('div', {}, punjabi(result.punjabi, 'meaning'), h('p', {}, result.meaning)),
      result.examples[0] ? h('p', { class: 'muted card-example' }, highlight(result.examples[0], entry.text)) : '')),
    h('div', { class: 'pair answers' },
      h('button', { type: 'button', class: 'button outline', onclick: () => answer(false) }, 'Forgot', h('small', {}, 'Back tomorrow')),
      h('button', { type: 'button', class: 'button', onclick: () => answer(true) }, 'I knew it', h('small', {}, `Back in ${days} days`))))];
}
