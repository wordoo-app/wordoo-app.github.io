import { dayKey } from '../dates.js';
import { h, toast } from '../dom.js';
import { lastAnswer, testKey } from '../gemini.js';
import { backBar, busy, errorBox, tabBar } from '../parts.js';
import { exportData, getKey, importData, setKey } from '../store.js';

let installEvent = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installEvent = event;
  if (location.hash === '#/settings') window.dispatchEvent(new Event('wordoo:refresh'));
});
window.addEventListener('appinstalled', () => { installEvent = null; });

function saveCopy() {
  const url = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
  const link = h('a', { href: url, download: `wordoo-backup-${dayKey()}.json` });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast('Backup saved in your Downloads');
}

const block = (title, text, ...rest) => h('section', { class: 'setting' }, h('div', {}, h('h2', {}, title), h('p', { class: 'muted' }, text)), rest);

export function settingsView(redraw) {
  const saved = getKey();
  const error = errorBox();
  const input = h('input', { type: 'password', 'aria-label': 'Gemini key', autocomplete: 'off', spellcheck: 'false', placeholder: saved ? `Key saved (ends in ${saved.slice(-4)})` : 'Paste your key' });
  const submit = h('button', { type: 'submit', class: 'button' }, 'Save and test');
  const picker = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    try {
      const count = await importData(await file.text());
      toast(count ? `Restored ${count} ${count === 1 ? 'item' : 'items'}` : 'Everything in this file is already here');
    } catch (problem) { toast(problem.message); }
  } });

  const keyForm = h('form', { class: 'setting', onsubmit: (event) => {
    event.preventDefault();
    const key = input.value.trim() || saved;
    if (!key) return input.focus();
    busy(submit, 'Testing…', error, async () => {
      try {
        await testKey(key);
      } catch (problem) {
        // A busy or offline Gemini does not mean the key is wrong, so keep it.
        if (problem.kind === 'key') throw Object.assign(new Error('Google did not accept this key. Copy it again and paste the whole key.'), { kind: 'badkey' });
        await setKey(key);
        throw problem;
      }
      await setKey(key);
      toast('Your key works. You are ready to go.');
      redraw();
    });
  } },
  h('div', {}, h('h2', {}, 'Gemini key'), h('p', { class: 'muted' }, 'Needed to look up words, translate and explain grammar. It is free, and it is saved only on this phone.')),
  input, error,
  h('div', { class: 'pair' }, h('a', { class: 'button outline', href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener' }, 'Get a free key'), submit),
  lastAnswer ? h('p', { class: 'muted' }, `Last answer: ${lastAnswer.seconds.toFixed(1)} seconds, from ${lastAnswer.model}`) : '',
  saved ? h('button', { type: 'button', class: 'text-button', onclick: async () => { await setKey(''); toast('Key removed'); redraw(); } }, 'Remove key') : '');

  return [backBar(), h('main', { class: 'settings' }, h('h1', {}, 'Settings'), keyForm,
    block('Backup', 'Your words, rules and notes are only on this phone. Keep a copy in case you lose it.',
      h('div', { class: 'pair' }, h('button', { type: 'button', class: 'button outline', onclick: () => picker.click() }, 'Restore'), h('button', { type: 'button', class: 'button outline', onclick: saveCopy }, 'Save a copy')), picker),
    installEvent ? block('Install', 'Put Wordoo on your home screen, like any other app.', h('button', { type: 'button', class: 'button', onclick: async () => { await installEvent.prompt(); installEvent = null; redraw(); } }, 'Install Wordoo')) : ''),
  tabBar()];
}
