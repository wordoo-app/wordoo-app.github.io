import { dayKey, inSentence } from '../dates.js';
import { h, icon, toast } from '../dom.js';
import { lookUp, wordExtras } from '../gemini.js';
import { backBar, busy, correctedText, errorBox, highlight, label, meaningList, numberBadge, punjabi, ruleBody, saveButton, segments, speakButton, starButton, tabBar, translationList } from '../parts.js';
import { addEntry, getEntry, getKey, removeEntry, restoreEntry, updateEntry } from '../store.js';

const refresh = () => window.dispatchEvent(new Event('wordoo:refresh'));

function similarPanel(entry) {
  const { similar, opposite } = entry.result.extras;
  const { meanings } = entry.result;
  const error = errorBox();
  const row = ({ word, punjabi: inPunjabi, note }) => h('li', { class: 'similar' },
    h('div', {}, h('strong', {}, word), ' ', h('span', { class: 'say', lang: 'pa' }, inPunjabi), h('p', {}, note)),
    saveButton(word, error, async () => addEntry({ ...await lookUp(getKey(), word), typed: word })));
  // Gemini may give a number that does not exist. Those go with the first meaning.
  const groupOf = (item) => (meanings[item.group - 1] ? item.group - 1 : 0);
  const groups = meanings.map((m, i) => [m, i, similar.filter((item) => groupOf(item) === i)]).filter(([, , items]) => items.length);
  return [error,
    groups.length ? h('h2', { class: 'part-title' }, 'Similar words', h('small', {}, 'Synonyms')) : '',
    groups.map(([m, i, items]) => h('section', {}, h('div', { class: 'group-title' }, meanings.length > 1 ? numberBadge(i + 1) : '', label(m.meaning)), h('ul', { class: 'list' }, items.map(row)))),
    opposite.length ? h('section', { class: 'opposites' }, h('h2', { class: 'part-title' }, 'Opposite words', h('small', {}, 'Antonyms')), h('ul', { class: 'list' }, opposite.map(row))) : '',
    groups.length || opposite.length ? '' : h('p', { class: 'muted' }, 'This word has no common similar words.')];
}

function formsPanel(entry) {
  const { forms } = entry.result.extras;
  const missing = ['Adjective', 'Adverb', 'Noun', 'Verb'].filter((kind) => !forms.some((form) => form.kind === kind)).map((kind) => kind.toLowerCase());
  return [h('ul', { class: 'list' }, forms.map((form) => h('li', { class: 'form' }, h('span', { class: 'label' }, form.kind),
    h('div', {}, h('strong', {}, form.word), ' ', h('span', { class: 'say', lang: 'pa' }, form.punjabi), h('p', {}, highlight(form.example, form.word))),
    speakButton(`${form.word}. ${form.example}`, `Listen to ${form.word}`, '', 18)))),
  missing.length ? h('p', { class: 'muted small' }, `Not commonly used as: ${missing.join(', ')}.`) : ''];
}

function wordBody(entry) {
  const panel = h('div', { class: 'panel-content', 'aria-live': 'polite' });
  let current = 'Meanings';

  function showMeanings() {
    panel.replaceChildren(meaningList(entry), entry.result.oneMeaning ? h('p', { class: 'muted small' }, 'This word was saved with one meaning. Tap “Look up again” to see all of them.') : '');
  }

  // Similar words and forms are asked for once, the first time you open them.
  async function showExtras(name) {
    const draw = () => panel.replaceChildren(...(name === 'Similar' ? similarPanel : formsPanel)(getEntry(entry.id)).flat(Infinity).filter(Boolean));
    if (getEntry(entry.id).result.extras) return draw();
    const error = errorBox();
    const button = h('button', { type: 'button', class: 'button outline', onclick: load }, 'Try again');
    panel.replaceChildren(error, button);
    async function load() {
      await busy(button, 'Asking Gemini…', error, async () => {
        const extras = await wordExtras(getKey(), entry.text, entry.result.meanings);
        // The word may have been deleted or looked up again while waiting.
        const now = getEntry(entry.id);
        if (now?.result.meanings !== entry.result.meanings) return;
        await updateEntry(entry.id, { result: { ...now.result, extras } });
        if (panel.contains(button)) draw();
      });
    }
    await load();
  }

  const pick = (name) => { current = name; return current === 'Meanings' ? showMeanings() : showExtras(name); };
  showMeanings();
  return h('div', {}, segments(['Meanings', 'Similar', 'Forms'], current, pick), panel);
}

const idiomBody = ({ result, text }) => [
  result.literal ? h('section', { class: 'band' }, label('Word by word'), punjabi(result.literal)) : '',
  h('section', {}, label('What it really means'), meaningList({ result, text })),
  result.use ? h('section', {}, label('Where you can say it'), h('p', {}, result.use)) : ''];

const learnedBody = (entry) => [
  h('section', { class: 'split word-head' }, h('div', {}, entry.type === 'idiom' ? h('p', { class: 'kind' }, 'Idiom') : '', h('h1', {}, entry.text), punjabi(entry.result.pronunciation, 'say')),
    speakButton(entry.text, undefined, 'solid', 22)),
  entry.type === 'idiom' ? idiomBody(entry) : wordBody(entry)];

const ruleView = ({ text, result }) => [
  h('section', { class: 'word-head' }, h('p', { class: 'kind' }, 'Grammar'), h('h1', {}, text), punjabi(result.summary, 'say')),
  h('section', { class: 'rule-open' }, ruleBody(result))];

const sentenceBody = (entry) => [h('section', { class: 'original' }, h('h1', { class: 'label' }, 'You typed'), punjabi(entry.text)), translationList(entry.result)];

const textBody = (entry) => [h('h1', {}, 'Your text'), correctedText(entry), h('a', { class: 'button outline', href: `#/test/${entry.id}` }, 'Write it again')];

const BODY = { text: textBody, word: learnedBody, idiom: learnedBody, sentence: sentenceBody, rule: ruleView };

export function entryView(id) {
  const entry = getEntry(id);
  if (!entry || !BODY[entry.type]) return [backBar(), h('main', {}, h('h1', {}, 'Not found'), h('p', {}, 'This word is not on this phone.')), tabBar()];

  async function remove() {
    const removed = await removeEntry(id);
    location.replace('#/history');
    toast('Deleted', { label: 'Undo', run: async () => { await restoreEntry(removed); refresh(); } });
  }

  // Replaces the explanation. The review progress stays.
  const error = errorBox();
  const again = h('button', { type: 'button', class: 'text-button', onclick: () => busy(again, 'Looking it up…', error, async () => {
    const { type, result } = await lookUp(getKey(), entry.text);
    if (!getEntry(id)) return;
    await updateEntry(id, { type, result });
    toast('Updated');
    if (again.isConnected) refresh();
  }) }, 'Look up again');

  const today = dayKey();
  const saved = `${entry.seenOnly ? 'Seen' : 'Saved'} ${inSentence(dayKey(new Date(entry.createdAt)))}.`;
  const next = entry.card ? ` Next review ${inSentence(entry.card.due < today ? today : entry.card.due)}.` : '';
  return [backBar(starButton(entry)), h('main', { class: 'entry' },
    BODY[entry.type](entry),
    h('div', { class: 'split saved' }, h('span', { class: 'saved-note' }, icon('check', 18), saved + next)),
    error,
    h('div', { class: 'split saved entry-actions' }, entry.type === 'word' || (entry.type === 'idiom' && !entry.fromApp) ? again : h('span'), h('button', { type: 'button', class: 'text-button danger', onclick: remove }, 'Delete'))),
  tabBar()];
}
