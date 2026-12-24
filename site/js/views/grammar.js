import { h, icon, toast } from '../dom.js';
import { explainRule } from '../gemini.js';
import { GRAMMAR_TOPICS, RULES } from '../grammar.js';
import { busy, byDay, errorBox, label, ruleBody, searchBox, segments, tabBar, topBar } from '../parts.js';
import { addEntry, findKept, getKey, keepRule, myRules, normal, ofType, seeRule } from '../store.js';

const SECTIONS = ['All rules', 'My rules'];
let section = SECTIONS[0];
let search = '';
const READING = 1500; // a rule open this long goes into History by itself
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
  const showCount = () => { count.textContent = `${myRules().length} saved`; };

  function saveOrRemove(rule) {
    const entry = findKept('rule', rule.text);
    const saved = Boolean(entry && !entry.seenOnly);
    const button = h('button', { type: 'button', class: `save-button ${saved ? 'remove' : ''}`, 'aria-label': `${saved ? 'Remove' : 'Save'} ${rule.text}`, onclick: async () => {
      button.disabled = true;
      await keepRule(rule, !saved);
      if (saved) toast('Removed from My rules', { label: 'Undo', run: async () => { await keepRule(rule, true); showCount(); draw(); } });
      else toast('Saved in My rules');
      showCount();
      if (section === SECTIONS[1]) draw(); else button.replaceWith(saveOrRemove(rule));
    } }, saved ? 'Remove' : '+ Save');
    return button;
  }

  // Waits a moment, so rules that only flash by while typing or tapping are not counted.
  function noteReading({ currentTarget: details }, rule) {
    if (details.open) setTimeout(() => { if (details.open && details.isConnected) seeRule(rule).catch(console.error); }, READING);
  }

  const ruleRow = (rule, open = false) => h('li', {}, h('details', { open, ontoggle: (event) => noteReading(event, rule) }, h('summary', {},
    h('div', {}, h('strong', {}, rule.text), h('span', { lang: 'pa' }, rule.result.summary)), icon('down')),
  h('div', { class: 'rule-open' },
    ruleBody(rule.result), saveOrRemove(rule))));

  // Offered when no rule has exactly this name.
  function askGemini(question) {
    const error = errorBox();
    const button = h('button', { type: 'button', class: 'button' }, `Explain “${question}” and save`);
    button.addEventListener('click', () => busy(button, 'Asking Gemini…', error, async () => {
      const { text, result } = await explainRule(getKey(), question);
      const added = await addEntry({ type: 'rule', text, typed: question, result });
      const entry = added.seenOnly ? await keepRule(added, true) : added;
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
    if (section === SECTIONS[1]) {
      const mine = myRules();
      const groups = byDay(findRules(mine, query), (rule) => ruleRow(rule, rule.id === justSaved));
      results.replaceChildren(...(groups.length ? groups : [h('p', { class: 'muted' }, mine.length ? 'No matches in your rules. Try All rules.' : 'Save a rule from All rules, or search for one you read somewhere. It is kept here.')]));
      return;
    }
    // Rules explained by Gemini can be found here too.
    const all = [...RULES, ...ofType('rule').filter((rule) => !RULES.some((known) => normal(known.text) === normal(rule.text)))];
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
