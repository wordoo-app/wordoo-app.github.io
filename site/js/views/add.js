import { lookUp } from '../gemini.js';
import { h, icon, toast } from '../dom.js';
import { busy, errorBox, label, tagChips } from '../parts.js';
import { addEntry, findEntry, getKey, getLastTag } from '../store.js';
import { startTranslation } from './translate.js';

const PUNJABI_OR_HINDI = /[\u0900-\u097F\u0A00-\u0A7F]/;

export function addSheet(close) {
  let tag = getLastTag();
  const error = errorBox();
  const input = h('input', { id: 'word', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'search', maxlength: '80', placeholder: 'For example: wing it' });
  const submit = h('button', { type: 'submit', class: 'button' }, 'Look up and save');
  const toTranslate = () => { startTranslation(input.value.trim()); location.replace('#/translate'); };
  const show = (entry) => location.replace(`#/entry/${entry.id}`);

  async function save(event) {
    event.preventDefault();
    const typed = input.value.trim();
    if (!typed) return input.focus();
    if (PUNJABI_OR_HINDI.test(typed)) return toTranslate();
    const saved = findEntry('word', typed);
    if (saved) { toast('You already saved this one.'); return show(saved); }
    input.blur();
    await busy(submit, 'Looking it up…', error, async () => {
      const { word, ...result } = await lookUp(getKey(), typed);
      const entry = await addEntry({ type: 'word', text: word, typed, result, tag });
      // The user may have closed the sheet while waiting. The word is saved either way.
      if (form.isConnected) show(entry); else toast(`Saved “${entry.text}”`);
    });
  }

  const form = h('form', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'add-title', onsubmit: save },
    h('div', { class: 'split' }, h('h1', { id: 'add-title' }, 'Add a word'),
      h('button', { type: 'button', class: 'icon-button', 'aria-label': 'Close', onclick: close }, icon('close'))),
    h('div', { class: 'field' }, h('label', { for: 'word' }, 'English word or phrase'), input),
    h('div', { class: 'field' }, label('Where did you hear it?'), tagChips(tag, (picked) => { tag = picked; })),
    error,
    h('div', { class: 'sheet-actions' }, submit, h('button', { type: 'button', class: 'text-button', onclick: toTranslate }, 'Translate a sentence instead')));
  return { form, input };
}
