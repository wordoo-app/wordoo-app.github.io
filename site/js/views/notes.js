import { h, icon, toast } from '../dom.js';
import { addButton, backBar, byDay, chips, errorBox, label, searchBox, speakButton } from '../parts.js';
import { speak } from '../speech.js';
import { NOTE_KINDS, addEntry, getEntry, ofType, removeEntry, restoreEntry, updateEntry } from '../store.js';

const PLURAL = { 'Tongue twister': 'Tongue twisters', Sentence: 'Sentences', Idea: 'Ideas', Other: 'Other' };
const isEnglish = (text) => /[a-z]/i.test(text) && !/[\u0900-\u097F\u0A00-\u0A7F]/.test(text);
let filter = 'All';
let search = '';
let draft = { text: '', kind: NOTE_KINDS[0] }; // a new note that is not saved yet

const noteRow = (note) => h('li', { class: 'note' },
  h('a', { href: `#/note/${note.id}` }, h('p', {}, note.text), h('span', {}, note.result.kind)),
  isEnglish(note.text) ? speakButton(note.text, 'Listen to this note', '', 18) : '');

export function notesView() {
  const results = h('div', { class: 'stack' });
  const all = ofType('note');

  function draw() {
    const query = search.trim().toLowerCase();
    const groups = byDay(all.filter((note) => (filter === 'All' || PLURAL[note.result.kind] === filter) && note.text.toLowerCase().includes(query)), noteRow);
    results.replaceChildren(...(groups.length ? groups : [h('p', { class: 'muted' }, all.length ? 'No notes found here.' : 'Tap the + button to write your first note. Try a tongue twister: “She sells seashells by the seashore.”')]));
  }

  draw();
  return [backBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'Notes'), h('span', { class: 'muted' }, `${all.length} ${all.length === 1 ? 'note' : 'notes'}`)),
    searchBox('Search notes', search, (value) => { search = value; draw(); }),
    h('div', { class: 'scroll-chips' }, chips(['All', ...Object.values(PLURAL)], filter, (picked) => { filter = picked; draw(); }, 'Filter')),
    results), h('div', { class: 'dock' }, addButton('#/note', 'New note'))];
}

const close = () => { if (history.state?.inApp) history.back(); else location.replace('#/notes'); };

// Writes a new note, or changes a saved one.
export function noteView(id) {
  const note = id ? getEntry(id) : null;
  if (id && note?.type !== 'note') return [backBar(), h('main', {}, h('h1', {}, 'Not found'), h('p', {}, 'This note is not on this phone.'))];
  let kind = note?.result.kind ?? draft.kind;
  const keepDraft = () => { if (!note) draft = { text: text.value, kind }; };
  const error = errorBox();
  const text = h('textarea', { id: 'note', rows: '6', maxlength: '2000', value: note?.text ?? draft.text, oninput: keepDraft });
  const listen = (rate) => (text.value.trim() ? speak(text.value, rate) : text.focus());

  async function save(event) {
    event.preventDefault();
    const value = text.value.trim();
    if (!value) return text.focus();
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      if (note) await updateEntry(id, { text: value, result: { kind } });
      else {
        const before = ofType('note').length;
        await addEntry({ type: 'note', text: value, result: { kind } });
        draft = { text: '', kind };
        if (ofType('note').length === before) toast('You already have this note.');
      }
      close();
    } catch (problem) {
      console.error(problem);
      submit.disabled = false;
      error.replaceChildren('Could not save. Please try again.');
    }
  }

  async function remove() {
    const removed = await removeEntry(id);
    close();
    toast('Note deleted', { label: 'Undo', run: async () => { await restoreEntry(removed); window.dispatchEvent(new Event('wordoo:refresh')); } });
  }

  const submit = h('button', { type: 'submit', class: 'button' }, 'Save note');
  return [backBar(), h('main', {}, h('h1', {}, note ? 'Your note' : 'New note'),
    h('form', { class: 'stack note-form', onsubmit: save },
      h('div', { class: 'field' }, label('What is it?'), chips(NOTE_KINDS, kind, (picked) => { kind = picked; keepDraft(); }, 'What is it?')),
      h('div', { class: 'field' }, h('label', { for: 'note' }, 'Your note, in English or Punjabi'), text),
      h('div', { class: 'pair' },
        h('button', { type: 'button', class: 'button outline', onclick: () => listen() }, icon('speak', 18), 'Listen'),
        h('button', { type: 'button', class: 'button outline', onclick: () => listen(0.55) }, icon('speak', 18), 'Listen slowly')),
      error, submit,
      note ? h('button', { type: 'button', class: 'text-button danger', onclick: remove }, 'Delete note') : ''))];
}
