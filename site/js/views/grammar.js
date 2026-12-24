import { h, icon, toast } from '../dom.js';
import { explainRule } from '../gemini.js';
import { GRAMMAR_TOPICS, RULES } from '../grammar.js';
import { busy, byDay, errorBox, exampleLine, label, searchBox, segments, tabBar, topBar } from '../parts.js';
import { addEntry, findKept, getKey, normal, ofType, removeEntry, restoreEntry } from '../store.js';

const SECTIONS = ['All rules', 'My rules'];
let section = SECTIONS[0];
let search = '';
let justSaved = null; // the rule Gemini has just explained, shown open

const names = ({ text, result }) => [text, ...text.split(' / '), ...result.parts.map((part) => part.title)].map(normal);
const isExact = (rule, query) => names(rule).includes(query) || normal(rule.typed ?? '') === query;

function findRules(list, query) {
  if (!query) return list;
  const found = list.filter(({ text, also, typed, result }) => [text, also, typed, result.topic, result.summary, ...result.parts.flatMap((part) => [part.title, part.punjabi])]
    .some((value) => value && normal(value).includes(query)));
  return found.sort((a, b) => isExact(b, query) - isExact(a, query));
}

export function grammarView() {
  const results = h('div', { class: 'stack' });
  const count = h('span', { class: 'muted' });
  const showCount = () => { count.textContent = `${ofType('rule').length} saved`; };

  function saveOrRemove(rule) {
    const saved = findKept('rule', rule.text);
    const button = h('button', { type: 'button', class: `save-button ${saved ? 'remove' : ''}`, 'aria-label': `${saved ? 'Remove' : 'Save'} ${rule.text}`, onclick: async () => {
      button.disabled = true;
      if (saved) {
        const removed = await removeEntry(saved.id);
        toast('Removed from My rules', { label: 'Undo', run: async () => { await restoreEntry(removed); showCount(); draw(); } });
      } else {
        await addEntry({ type: 'rule', text: rule.text, result: rule.result, fromApp: true });
        toast('Saved in My rules');
      }
      showCount();
      if (section === SECTIONS[1]) draw(); else button.replaceWith(saveOrRemove(rule));
    } }, saved ? 'Remove' : '+ Save');
    return button;
  }

  const ruleRow = (rule, open = false) => h('li', {}, h('details', { open }, h('summary', {},
    h('div', {}, h('strong', {}, rule.text), h('span', { lang: 'pa' }, rule.result.summary)), icon('down')),
  h('div', { class: 'rule-open' },
    rule.result.parts.map((part) => h('div', { class: 'rule-part' }, h('strong', {}, part.title), h('span', { class: 'say', lang: 'pa' }, part.punjabi), exampleLine(part.example, part.title))),
    label('Common mistake'), h('p', { class: 'wrong' }, rule.result.wrong), h('p', { class: 'right' }, icon('check', 16), rule.result.right),
    saveOrRemove(rule))));

  // Offered when no rule has exactly this name.
  function askGemini(question) {
    const error = errorBox();
    const button = h('button', { type: 'button', class: 'button' }, `Explain “${question}” and save`);
    button.addEventListener('click', () => busy(button, 'Asking Gemini…', error, async () => {
      const { text, result } = await explainRule(getKey(), question);
      const entry = await addEntry({ type: 'rule', text, typed: question, result });
      toast('Saved in My rules');
      if (!button.isConnected) return;
      search = '';
      section = SECTIONS[1];
      justSaved = entry.id;
      window.dispatchEvent(new Event('wordoo:refresh'));
      window.scrollTo(0, 0);
    }));
    return [button, error];
  }

  function draw() {
    const query = normal(search);
    const mine = ofType('rule');
    if (section === SECTIONS[1]) {
      const groups = byDay(findRules(mine, query), (rule) => ruleRow(rule, rule.id === justSaved));
      results.replaceChildren(...(groups.length ? groups : [h('p', { class: 'muted' }, mine.length ? 'No matches in your rules. Try All rules.' : 'Save a rule from All rules, or search for one you read somewhere. It is kept here.')]));
      return;
    }
    // Rules explained by Gemini can be found here too.
    const all = [...RULES, ...mine.filter((rule) => !RULES.some((known) => normal(known.text) === normal(rule.text)))];
    if (!query) {
      results.replaceChildren(...GRAMMAR_TOPICS.map((topic) => h('section', {}, label(topic), h('ul', { class: 'list' }, RULES.filter((rule) => rule.topic === topic).map((rule) => ruleRow(rule))))));
      return;
    }
    const found = findRules(all, query);
    const exact = found.some((rule) => isExact(rule, query));
    results.replaceChildren(...[
      found.length ? h('ul', { class: 'list' }, found.map((rule, i) => ruleRow(rule, i === 0 && exact))) : '',
      exact || query.length < 2 ? '' : h('div', { class: 'stack' },
        h('p', { class: 'muted' }, found.length ? 'Not the one you want? Gemini can explain it.' : `“${search.trim()}” is not in the list yet. Gemini can explain it, and it will be saved in My rules.`), askGemini(search.trim())),
    ].filter(Boolean));
  }

  const open = (name) => { section = name; draw(); };
  draw();
  showCount();
  justSaved = null;
  return [topBar(), h('main', {},
    h('div', { class: 'split' }, h('h1', {}, 'Grammar'), count),
    segments(SECTIONS, section, open),
    searchBox('Search, for example: had been', search, (value) => { search = value.slice(0, 80); draw(); }),
    results), tabBar('Grammar')];
}
