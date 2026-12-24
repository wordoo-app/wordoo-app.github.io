// Pieces shared by several screens.
import { dayKey, friendlyDate } from './dates.js';
import { compare } from './diff.js';
import { drawing, h, icon, toast } from './dom.js';
import { speak } from './speech.js';
import { findLearned, getEntry, isSeenToday, toggleStar } from './store.js';

// The "oo" in Wordoo: two linked rings, for two languages.
const RINGS = `<svg class="rings" aria-hidden="true" viewBox="0 0 87 56"><circle class="ring-a" cx="28" cy="28" r="22.25"/><circle class="ring-b" cx="59" cy="28" r="22.25"/><path class="ring-a" d="M29.94 5.83A22.25 22.25 0 0 1 50.25 28"/></svg>`;
export const logo = () => h('div', { class: 'logo', role: 'img', 'aria-label': 'Wordoo' }, h('span', { 'aria-hidden': 'true' }, 'Word'), drawing(RINGS));

export const iconButton = (name, label, onclick, className = '', size = 20) =>
  h('button', { type: 'button', class: `icon-button ${className}`, 'aria-label': label, onclick }, icon(name, size));
export const iconLink = (name, label, href) => h('a', { class: 'icon-button', 'aria-label': label, href }, icon(name));
export const speakButton = (text, label = `Listen to ${text}`, className = '', size = 20) => iconButton('speak', label, () => speak(text), className, size);

export const topBar = () => h('header', { class: 'bar' }, logo(), h('div', { class: 'bar-right' }, iconLink('notes', 'Notes', '#/notes'), iconLink('settings', 'Settings', '#/settings')));
export const backBar = (...right) => h('header', { class: 'bar bar-back' },
  iconButton('back', 'Back', () => { if (history.state?.inApp) history.back(); else location.hash = '#/'; }), h('div', { class: 'bar-right' }, right));

// The yellow + that floats above the bottom of the screen.
export const addButton = (href, name) => h('a', { class: 'add', href, 'aria-label': name }, icon('plus', 26));

export function tabBar(current) {
  const tab = (name, path, iconName) => h('a', { href: path, 'aria-current': name === current ? 'page' : null }, icon(iconName, 21), name);
  return h('nav', { class: 'tabs', 'aria-label': 'Main' },
    tab('Home', '#/', 'home'), tab('Vocabulary', '#/vocabulary', 'vocabulary'), tab('Idioms', '#/idioms', 'idioms'),
    tab('Grammar', '#/grammar', 'grammar'), tab('History', '#/history', 'history'),
    addButton('#/add', 'Add or translate'));
}

export const punjabi = (text, className = '') => h('div', { lang: 'pa', class: className }, text);
export const label = (text) => h('h2', { class: 'label' }, text);

export function starButton(entry) {
  const name = titleOf(entry);
  const button = iconButton('star', '', async () => {
    paint((await toggleStar(entry.id)).starred);
  }, 'star');
  const paint = (on) => { button.setAttribute('aria-pressed', on); button.setAttribute('aria-label', `Star ${name}`); };
  paint(getEntry(entry.id)?.starred ?? entry.starred);
  return button;
}

export function chips(options, selected, onpick, groupLabel) {
  const buttons = options.map((option) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(option === selected), onclick: () => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === option)));
    onpick(option);
  } }, option));
  return h('div', { class: 'chips', role: 'group', 'aria-label': groupLabel }, buttons);
}

// A row of choices with a line under the chosen one.
export function segments(names, selected, onpick) {
  const buttons = names.map((name) => h('button', { type: 'button', 'aria-pressed': String(name === selected), onclick: () => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === name)));
    onpick(name);
  } }, name));
  return h('div', { class: 'segments', role: 'group' }, buttons);
}

export const searchBox = (hint, value, onsearch) => h('div', { class: 'search' }, icon('search', 18),
  h('input', { type: 'search', 'aria-label': hint, placeholder: hint, value, enterkeyhint: 'search', oninput: (event) => onsearch(event.target.value) }));

// One list for each day, newest first. An entry with several times is shown on each of those days.
export function byDay(list, row, timesOf = (entry) => [entry.createdAt]) {
  const groups = new Map();
  const visits = list.flatMap((entry) => timesOf(entry).map((time) => ({ entry, time }))).sort((a, b) => b.time - a.time);
  for (const { entry, time } of visits) {
    const day = dayKey(new Date(time));
    groups.set(day, [...(groups.get(day) ?? []), entry]);
  }
  return [...groups].map(([day, items]) => h('section', {}, label(friendlyDate(day)), h('ul', { class: 'list' }, items.map((entry) => row(entry)))));
}

const OTHER_TITLES = { sentence: 'natural', text: 'corrected' };
export const titleOf = ({ type, text, result }) => result[OTHER_TITLES[type]] ?? text;
const thingsToFix = (count) => (count ? `${count} ${count === 1 ? 'thing' : 'things'} to fix` : 'No mistakes');
function subtitleOf({ type, text, result }) {
  if (type === 'sentence') return text;
  if (type === 'text') return thingsToFix(result.mistakes.length);
  return type === 'rule' ? result.summary : result.meanings.map((m) => m.punjabi).join(' · ');
}
const KINDS = { word: 'Word', idiom: 'Idiom', rule: 'Grammar', sentence: 'Translation', text: 'My text' };
export const entryRow = (entry, showKind = false) => h('li', { class: 'row' },
  h('a', { href: `#/entry/${entry.id}` }, h('strong', {}, titleOf(entry)), h('span', {}, showKind ? `${KINDS[entry.type]} · ` : '', h('bdi', { lang: 'pa' }, subtitleOf(entry)))),
  speakButton(titleOf(entry).replace(/ \/ /g, ', '), `Listen to ${titleOf(entry)}`, '', 18), starButton(entry));

export const numberBadge = (n) => h('span', { class: 'number', 'aria-hidden': 'true' }, String(n));

// All meanings of a word. The number is hidden when there is only one.
export const meaningList = (entry, { examples = 2, listen = true } = {}) => h('ol', { class: 'list meanings' },
  entry.result.meanings.map((m, i, all) => h('li', {}, all.length > 1 ? numberBadge(i + 1) : '', h('div', {},
    punjabi(m.punjabi, 'meaning'), h('p', {}, m.meaning),
    m.examples.slice(0, examples).map((example) => exampleLine(example, entry.text, listen))))));
export const exampleLine = (example, word, listen = true) => h('div', { class: 'example' },
  h('span', {}, highlight(example, word)), listen ? speakButton(example, 'Listen to this sentence', '', 18) : '');

// "+ Save" that turns into a link to the saved word.
export function saveButton(text, error, save) {
  const saved = (entry) => h('a', { class: 'saved-link', href: `#/entry/${entry.id}`, 'aria-label': `${text} is saved. Open it` }, icon('check', 16), 'Saved');
  const already = findLearned(text);
  if (already) return saved(already);
  const button = h('button', { type: 'button', class: 'save-button', 'aria-label': `Save ${text}`, onclick: () => busy(button, 'Saving…', error, async () => {
    const entry = await save();
    button.replaceWith(saved(entry));
    toast('Saved. First review tomorrow.');
  }) }, '+ Save');
  return button;
}

// For words and idioms from the daily lists: puts one in today's History, and in the daily review.
export function todayButton(text, error, save) {
  const done = (entry) => h('a', { class: 'saved-link', href: `#/entry/${entry.id}` }, icon('check', 16), 'In today’s list');
  const entry = findLearned(text);
  if (entry && isSeenToday(entry)) return done(entry);
  const button = h('button', { type: 'button', class: 'save-button', 'aria-label': `Save ${text} to today`, onclick: () => busy(button, 'Saving…', error, async () => {
    button.replaceWith(done(await save()));
    toast('Saved in History, under Today');
  }) }, '+ Save to today');
  return button;
}

// What a grammar rule says: when to use it, examples and a common mistake.
export const ruleBody = ({ parts, wrong, right }) => [
  parts.map((part) => h('div', { class: 'rule-part' }, h('strong', {}, part.title), h('span', { class: 'say', lang: 'pa' }, part.punjabi), exampleLine(part.example, part.title))),
  label('Common mistake'), h('p', { class: 'wrong' }, wrong), h('p', { class: 'right' }, icon('check', 16), right)];

// Shows the word in bold inside an example sentence, also "tweaked" for "tweak".
export function highlight(sentence, word) {
  const safe = word.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const find = (ending) => sentence.match(new RegExp(`(?<![\\p{L}])${safe}${ending}`, 'iu'));
  const match = find('(?!\\p{L})') ?? find('\\p{L}*');
  if (!match) return [sentence];
  return [sentence.slice(0, match.index), h('b', {}, match[0]), sentence.slice(match.index + match[0].length)];
}

// One side (0: before, 1: after) of a corrected text, with the changed words marked.
export const changedText = (before, after, side, tag) => compare(before, after)[side].map(({ text, changed }) => (changed ? h(tag, {}, text) : text));

// The user's own text: every mistake with its reason, then the whole text written the right way.
export const correctedText = ({ text, result: { corrected, mistakes } }) => [
  h('section', {}, label('You wrote'), h('p', { class: 'own' }, mistakes.length ? changedText(text, corrected, 0, 'u') : text)),
  mistakes.length ? h('section', {}, h('h2', { class: 'part-title' }, thingsToFix(mistakes.length)), h('ol', { class: 'list meanings' }, mistakes.map((m, i) => h('li', {}, numberBadge(i + 1),
    h('div', {}, h('p', { class: 'change' }, h('s', {}, m.wrong), ' ', h('b', {}, m.right)), h('p', { class: 'label' }, m.rule), punjabi(m.why)))))) : '',
  h('section', { class: 'right-way' }, h('div', { class: 'split' }, h('h2', { class: 'part-title' }, mistakes.length ? 'The right way to write it' : 'No mistakes. Well done!'), speakButton(corrected, 'Listen to the whole text', 'green')),
    h('p', { class: 'own' }, mistakes.length ? changedText(text, corrected, 1, 'b') : corrected))];

export const translationList = (result) => h('ul', { class: 'list translations' },
  ['natural', 'casual', 'polite'].map((tone) => {
    const name = tone[0].toUpperCase() + tone.slice(1);
    return h('li', { class: tone }, h('div', { class: 'split' }, label(name), h('div', { class: 'actions' },
      iconButton('copy', `Copy ${name}`, async () => {
        try { await navigator.clipboard.writeText(result[tone]); toast('Copied'); } catch { toast('Could not copy.'); }
      }, '', 18),
      speakButton(result[tone], `Listen to ${name}`, '', 18))), h('p', {}, result[tone]));
  }));

// Runs a slow task while its button shows progress. Errors go in the given box.
export async function busy(button, message, errorBox, task) {
  if (button.disabled) return;
  const before = button.textContent;
  button.disabled = true;
  button.textContent = message;
  errorBox.replaceChildren();
  try {
    await task();
  } catch (error) {
    console.error(error);
    const known = Boolean(error.kind);
    errorBox.replaceChildren(known ? error.message : 'Something went wrong. Please try again.',
      ['nokey', 'key'].includes(error.kind) ? h('a', { href: '#/settings' }, 'Open Settings') : '');
  } finally {
    button.disabled = false;
    button.textContent = before;
  }
}
export const errorBox = () => h('div', { class: 'error', role: 'alert' });

export function streakRow(list, scale = 1, name = '') {
  const step = 21, r = 12, width = (list.length - 1) * step + 2 * r + 4;
  const dots = list.map(({ letter, kind }, i) => `<g class="day-${kind}"><circle cx="${r + 2 + i * step}" cy="14" r="${kind === 'done' ? 12.75 : 11}"/><text x="${r + 2 + i * step}" y="18.2">${letter}</text></g>`).join('');
  return drawing(`<svg class="days" role="img" aria-label="${name}" width="${width * scale}" height="${28 * scale}" viewBox="0 0 ${width} 28">${dots}</svg>`);
}
