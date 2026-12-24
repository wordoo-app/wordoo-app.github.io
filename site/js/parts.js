// Pieces shared by several screens.
import { drawing, h, icon, toast } from './dom.js';
import { speak } from './speech.js';
import { TAGS, getEntry, toggleStar } from './store.js';

// The "oo" in Wordoo: two linked rings, for two languages.
const RINGS = `<svg class="rings" aria-hidden="true" viewBox="0 0 87 56"><circle class="ring-a" cx="28" cy="28" r="22.25"/><circle class="ring-b" cx="59" cy="28" r="22.25"/><path class="ring-a" d="M29.94 5.83A22.25 22.25 0 0 1 50.25 28"/></svg>`;
export const logo = () => h('div', { class: 'logo', role: 'img', 'aria-label': 'Wordoo' }, h('span', { 'aria-hidden': 'true' }, 'Word'), drawing(RINGS));

export const iconButton = (name, label, onclick, className = '', size = 20) =>
  h('button', { type: 'button', class: `icon-button ${className}`, 'aria-label': label, onclick }, icon(name, size));
export const iconLink = (name, label, href) => h('a', { class: 'icon-button', 'aria-label': label, href }, icon(name));
export const speakButton = (text, label = `Listen to ${text}`, className = '', size = 20) => iconButton('speak', label, () => speak(text), className, size);

export const topBar = () => h('header', { class: 'bar' }, logo(), iconLink('settings', 'Settings', '#/settings'));
export const backBar = (...right) => h('header', { class: 'bar bar-back' },
  iconButton('back', 'Back', () => { if (history.state?.inApp) history.back(); else location.hash = '#/'; }), h('div', { class: 'bar-right' }, right));

export function tabBar(current) {
  const tab = (name, path, iconName) => h('a', { href: path, 'aria-current': name === current ? 'page' : null }, icon(iconName, 21), name);
  return h('nav', { class: 'tabs', 'aria-label': 'Main' },
    tab('Home', '#/', 'home'), tab('Translate', '#/translate', 'translate'),
    h('a', { class: 'add', href: '#/add', 'aria-label': 'Add a word' }, icon('plus', 26)),
    tab('Review', '#/review', 'review'), tab('History', '#/history', 'history'));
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
export const tagChips = (selected, onpick) => chips(TAGS, selected, onpick, 'Where you heard it');

export const titleOf = (entry) => (entry.type === 'word' ? entry.text : entry.result.natural);
const subtitleOf = (entry) => (entry.type === 'word' ? entry.result.punjabi : entry.text);
export const entryRow = (entry) => h('li', { class: 'row' },
  h('a', { href: `#/entry/${entry.id}` }, h('strong', {}, titleOf(entry)), h('span', { lang: 'pa' }, subtitleOf(entry))),
  h('span', { class: 'row-tag' }, entry.tag), starButton(entry));

// Shows the word in bold inside an example sentence, also "tweaked" for "tweak".
export function highlight(sentence, word) {
  const safe = word.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = sentence.match(new RegExp(`(?<![\\p{L}])${safe}\\p{L}*`, 'iu'));
  if (!match) return [sentence];
  return [sentence.slice(0, match.index), h('b', {}, match[0]), sentence.slice(match.index + match[0].length)];
}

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
