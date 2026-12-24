import { h, icon, toast } from '../dom.js';
import { lookUp, translate } from '../gemini.js';
import { IDIOMS } from '../idioms.js';
import { busy, errorBox, label, tagChips } from '../parts.js';
import { addEntry, findLearned, findSentence, getKey, getLastTag, moreIdioms, normal, setLastTag } from '../store.js';

const PUNJABI_OR_HINDI = /[\u0900-\u097F\u0A00-\u0A7F]/;

// One sheet for both jobs: look up an English word or idiom, or translate a sentence.
export function addSheet(close, translating) {
  let tag = getLastTag();
  const error = errorBox();
  const show = (entry) => location.replace(`#/entry/${entry.id}`);
  const finish = (entry) => {
    // The user may have closed the sheet while waiting. It is saved either way.
    if (form.isConnected) show(entry); else toast('Saved in History');
  };

  const word = h('input', { id: 'word', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'search', maxlength: '80', placeholder: 'For example: snappy' });
  const sentence = h('textarea', { id: 'sentence', lang: 'pa', rows: '3', maxlength: '500', placeholder: 'Kal milde haan…' });
  const submit = h('button', { type: 'submit', class: 'button' });
  const fields = h('div', { class: 'stack' });

  function setMode(on) {
    translating = on;
    error.replaceChildren();
    modes.forEach((button, i) => button.setAttribute('aria-pressed', String(Boolean(i) === on)));
    submit.textContent = on ? 'Translate and save' : 'Look up and save';
    fields.replaceChildren(...(on
      ? [h('div', { class: 'field' }, h('label', { for: 'sentence' }, 'Punjabi or Hinglish'), sentence)]
      : [h('div', { class: 'field' }, h('label', { for: 'word' }, 'English word or idiom'), word),
        h('div', { class: 'field' }, label('Where did you hear it?'), tagChips(tag, (picked) => { tag = picked; }))]));
  }
  const modes = ['English word', 'Translate'].map((name, i) => h('button', { type: 'button', onclick: () => {
    if (submit.disabled) return;
    setMode(Boolean(i));
    (i ? sentence : word).focus();
  } }, name));

  async function saveWord() {
    const typed = word.value.trim();
    if (!typed) return word.focus();
    if (PUNJABI_OR_HINDI.test(typed)) {
      sentence.value = typed;
      setMode(true);
      return saveSentence();
    }
    const saved = findLearned(typed);
    if (saved) { toast('You already saved this one.'); return show(saved); }
    word.blur();
    await busy(submit, 'Looking it up…', error, async () => {
      await setLastTag(tag);
      const known = [...IDIOMS, ...moreIdioms()].find((idiom) => normal(idiom.text) === normal(typed));
      const found = known ? { type: 'idiom', text: known.text, result: known.result } : await lookUp(getKey(), typed);
      finish(await addEntry({ ...found, typed, tag }));
    });
  }

  async function saveSentence() {
    const text = sentence.value.trim();
    if (!text) return sentence.focus();
    const saved = findSentence(text);
    if (saved) return show(saved);
    sentence.blur();
    await busy(submit, 'Translating…', error, async () => {
      finish(await addEntry({ type: 'sentence', text, result: await translate(getKey(), text) }));
    });
  }

  const form = h('form', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'add-title', onsubmit: (event) => {
    event.preventDefault();
    return translating ? saveSentence() : saveWord();
  } },
  h('div', { class: 'split' }, h('h1', { id: 'add-title' }, 'Add'),
    h('button', { type: 'button', class: 'icon-button', 'aria-label': 'Close', onclick: close }, icon('close'))),
  h('div', { class: 'switch', role: 'group', 'aria-label': 'What to do' }, modes), fields, error, submit);
  setMode(translating);
  return { form, input: translating ? sentence : word };
}
