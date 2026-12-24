import { h } from '../dom.js';
import { translate } from '../gemini.js';
import { busy, errorBox, label, tabBar, tagChips, topBar, translationList } from '../parts.js';
import { addEntry, findEntry, getEntry, getKey, getLastTag, setLastTag, updateEntry } from '../store.js';

// Kept while the app is open, so switching tabs does not lose your text.
let draft = '';
let shownId = null;
export function startTranslation(text) { draft = text; shownId = null; }

export function translateView() {
  const error = errorBox();
  const output = h('div', { class: 'stack', 'aria-live': 'polite' });
  const input = h('textarea', { id: 'sentence', lang: 'pa', rows: '2', maxlength: '500', placeholder: 'Kal milde haan…', value: draft, oninput: () => { draft = input.value; } });
  const submit = h('button', { type: 'submit', class: 'button' }, 'Translate');

  function show(entry) {
    shownId = entry.id;
    output.replaceChildren(translationList(entry.result), h('section', { class: 'field' }, label('Where did you hear it?'),
      tagChips(entry.tag, async (tag) => { await updateEntry(entry.id, { tag }); await setLastTag(tag); })));
  }

  async function run(event) {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return input.focus();
    const saved = findEntry('sentence', text);
    if (saved) { error.replaceChildren(); return show(saved); }
    input.blur();
    await busy(submit, 'Translating…', error, async () => {
      output.replaceChildren();
      const result = await translate(getKey(), text);
      show(await addEntry({ type: 'sentence', text, result, tag: getLastTag() }));
    });
  }

  if (shownId && getEntry(shownId)) show(getEntry(shownId));
  return [topBar(), h('main', {}, h('h1', {}, 'Translate'),
    h('form', { class: 'translate-box', onsubmit: run }, h('label', { for: 'sentence' }, 'Punjabi or Hinglish'), input, submit), error, output), tabBar('Translate')];
}
