// Starts the app and shows the right screen for the address after "#".
import { h, toast } from './dom.js';
import { load } from './store.js';
import { addSheet } from './views/add.js';
import { entryView } from './views/entry.js';
import { grammarView } from './views/grammar.js';
import { historyView } from './views/history.js';
import { home } from './views/home.js';
import { noteView, notesView } from './views/notes.js';
import { reviewView } from './views/review.js';
import { idiomsView } from './views/idioms.js';
import { settingsView } from './views/settings.js';
import { testView } from './views/test.js';
import { vocabularyView } from './views/vocabulary.js';

const app = document.getElementById('app');
const sheet = document.getElementById('sheet');
const SCREENS = { '': home, vocabulary: vocabularyView, idioms: idiomsView, grammar: grammarView, notes: notesView, note: noteView, review: () => reviewView(render), history: historyView, settings: () => settingsView(render), test: (name) => testView(name, render), entry: entryView };

let shown = null; // the screen now under the sheet
const route = () => location.hash.replace(/^#\/?/, '');
const isAdding = (path) => path === 'add' || path === 'add/translate';

function drawScreen(path) {
  const [name, id] = path.split('/');
  const samePlace = shown === path;
  const scroll = samePlace ? window.scrollY : 0;
  app.replaceChildren(...(SCREENS[name] ?? home)(id));
  app.dataset.screen = name || 'home';
  shown = path;
  window.scrollTo(0, scroll);
  const heading = app.querySelector('h1');
  document.title = heading && name ? `${heading.textContent} · Wordoo` : 'Wordoo';
}

function closeSheet() {
  if (history.state?.inApp) history.back();
  else location.replace('#/');
}

function render() {
  const path = route();
  const adding = isAdding(path);
  if (!adding || shown === null) drawScreen(adding ? '' : path);
  app.inert = adding;
  document.body.classList.toggle('sheet-open', adding);
  if (!adding) return sheet.replaceChildren();
  const { form, input } = addSheet(closeSheet, path === 'add/translate');
  sheet.replaceChildren(h('div', { class: 'shade', onclick: closeSheet }), form);
  input.focus();
}

window.addEventListener('hashchange', () => {
  // Marks pages reached inside the app, so Back never leaves it by surprise.
  if (!history.state?.inApp) history.replaceState({ inApp: true }, '');
  render();
});
window.addEventListener('wordoo:refresh', render);
window.addEventListener('keydown', (event) => { if (event.key === 'Escape' && isAdding(route())) closeSheet(); });

// A new day may have started while the app was in the background.
let openedOn = new Date().toDateString();
document.addEventListener('visibilitychange', () => {
  const now = new Date().toDateString();
  if (document.visibilityState !== 'visible' || now === openedOn) return;
  openedOn = now;
  if (['', 'history'].includes(route())) render();
});

try {
  await load();
  render();
  navigator.storage?.persist?.(); // asks the browser not to clear the saved words
} catch (error) {
  console.error(error);
  app.replaceChildren(h('main', {}, h('h1', {}, 'Wordoo could not open'), h('p', {}, 'Your browser is blocking storage. Turn off private mode, then open Wordoo again.')));
}

if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('sw.js').catch(() => toast('Offline mode is not ready yet.'));
}
