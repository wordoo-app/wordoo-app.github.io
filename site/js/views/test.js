// "Test yourself": a mixed test of five, and the user's own text, written or spoken.
import { h, icon } from '../dom.js';
import { checkAnswer, correctText, hear } from '../gemini.js';
import { changedText, busy, errorBox, exampleLine, iconButton, label, meaningList, punjabi, ruleBody, speakButton } from '../parts.js';
import { record } from '../recorder.js';
import { addText, getEntry, getKey, recordTest, startTest, testProgress } from '../store.js';

const IDEAS = ['Tell a friend about your day today.', 'Talk about someone in your family.', 'Talk about your work.', 'Talk about something you bought.',
  'Tell a friend what you did last weekend.', 'Talk about food you like, or don’t like.', 'Talk about your home or your street.', 'Talk about your plans for tomorrow.'];

const goTo = (path) => { location.hash = path; };
const head = (title, back = '#/test') => h('header', { class: 'bar bar-back bar-title' }, h('a', { class: 'icon-button', href: back, 'aria-label': 'Back' }, icon('back')), h('h1', {}, title));
const foot = (...buttons) => h('div', { class: 'foot' }, buttons);
const quiet = (text, onclick) => h('button', { type: 'button', class: 'text-button quiet', onclick }, text);
const box = (id, name, props = {}) => h('div', { class: 'field ask' }, h('label', { for: id }, name),
  h(props.rows ? 'textarea' : 'input', { id, maxlength: '300', autocomplete: 'off', ...props }));

function roundMeter() {
  const { round, done, total } = testProgress();
  return h('div', { class: 'round' }, h('div', { class: 'split' }, h('strong', {}, `Round ${round}`), h('span', { class: 'muted' }, `${done} of ${total} done`)),
    h('progress', { max: total, value: String(done), 'aria-label': `Round ${round}` }));
}

// ---- The five questions ----
let session = null; // kept here so opening another screen does not lose your place

async function begin() {
  const items = await startTest();
  session = { index: 0, right: new Map(), items: items.map((entry, i) => {
    // A rule with several parts asks for sentences with two of them.
    const parts = entry.type === 'rule' ? entry.result.parts.map((part) => part.title).sort(() => Math.random() - 0.5).slice(0, 2) : [entry.text];
    return { id: entry.id, uses: parts, idea: IDEAS[(new Date().getDate() + i * 3) % IDEAS.length], meaning: '', sentences: parts.map(() => ''), retry: '' };
  }) };
}

function menu() {
  const { total } = testProgress();
  const error = errorBox();
  const start = h('button', { type: 'button', class: 'button', onclick: () => busy(start, 'Starting…', error, async () => {
    if (!session) await begin();
    goTo('#/test/five');
  }) }, session ? 'Go on with your test' : 'Start');
  return [head('Test yourself', '#/'), h('main', { class: 'test' },
    h('section', { class: 'test-card' },
      h('div', {}, h('h2', {}, 'Test of 5'), h('p', { class: 'muted' }, 'Words, idioms and grammar you learned, all mixed')),
      total ? [roundMeter(), start, error]
        : [h('p', {}, 'Save a few words first. Then test yourself here.'), h('a', { class: 'button', href: '#/vocabulary' }, 'Open Vocabulary')]),
    h('section', { class: 'test-card' },
      h('div', {}, h('h2', {}, 'My own text'), h('p', { class: 'muted' }, 'Write or speak anything. See every mistake and why.')),
      h('div', { class: 'pair' }, h('a', { class: 'button outline', href: '#/test/text' }, 'Write'),
        h('a', { class: 'button outline', href: '#/test/speak' }, icon('mic', 18), 'Speak'))))];
}

const testBar = () => h('header', { class: 'bar review-bar' }, iconButton('close', 'Stop the test', () => goTo('#/test')),
  h('progress', { max: session.items.length, value: String(session.index), 'aria-label': 'Test progress' }), h('span', {}, `${session.index + 1} of ${session.items.length}`));

const title = (entry, item) => h('section', { class: 'split test-word' }, h('div', {},
  entry.type === 'word' ? '' : h('p', { class: 'kind' }, entry.type === 'rule' ? 'Grammar' : 'Idiom'), h('h1', {}, entry.text),
  item.answered ? punjabi(entry.type === 'rule' ? entry.result.summary : entry.result.meanings.map((m) => m.punjabi).join(' · '), 'muted') : ''),
speakButton(entry.text.replace(/ \/ /g, ', '), `Listen to ${entry.text}`, 'green', 22));

function question(entry, item, redraw) {
  const isRule = entry.type === 'rule';
  const error = errorBox();
  const meaning = isRule ? null : box('meaning', 'What does it mean?', { placeholder: 'Punjabi, Hindi or English', value: item.meaning, oninput: (event) => { item.meaning = event.target.value; } });
  const sentences = item.uses.map((use, i) => box(`sentence${i}`, isRule ? `Write a sentence with “${use}”` : 'Use it in your own sentence',
    { rows: isRule ? '2' : '3', placeholder: 'Write about your real life', value: item.sentences[i], oninput: (event) => { item.sentences[i] = event.target.value; } }));

  async function settle(right) {
    await recordTest(entry.id, right);
    session?.right.set(entry.id, right);
    item.answered = true;
    if (location.hash === '#/test/five') redraw();
  }
  async function check(event) {
    event.preventDefault();
    const empty = [meaning, ...sentences].filter(Boolean).map((field) => field.lastChild).find((field) => !field.value.trim());
    if (empty) return empty.focus();
    await busy(button, 'Checking…', error, async () => {
      const given = item.uses.map((use, i) => ({ use, sentence: item.sentences[i].trim() }));
      item.check = await checkAnswer(getKey(), entry, isRule ? null : item.meaning.trim(), given);
      if (isRule) item.check.meaningRight = true;
      item.checked = given;
      await settle(item.check.meaningRight && item.check.sentences.every((s) => s.right));
    });
  }
  const button = h('button', { type: 'submit', class: 'button' }, isRule && sentences.length > 1 ? 'Check my sentences' : 'Check my sentence');
  return h('form', { class: 'test-form', onsubmit: check }, title(entry, item), meaning, sentences,
    h('details', { class: 'idea' }, h('summary', {}, h('div', {}, 'Need an idea?'), icon('down')), h('p', {}, item.idea)),
    error, foot(button, quiet('I don’t remember it', () => { if (!button.disabled) settle(false); })));
}

const verdict = (right, text) => h('p', { class: right ? 'verdict' : 'verdict fix' }, h('span', {}, icon(right ? 'check' : 'pen', 15)), text);
const sayLine = (text, word) => exampleLine(text, word);

// One checked sentence: right, or how to say it and why.
function checkedSentence({ use, sentence }, { right, corrected, why, natural }) {
  const [before, after] = right ? [sentence, ''] : compareNodes(sentence, corrected);
  return h('section', { class: 'checked' },
    verdict(right, right ? 'Your sentence is right' : 'Almost. Something to fix'),
    h('div', {}, label('You wrote'), h('p', { class: 'big' }, before)),
    right ? '' : h('div', { class: 'better' }, label('Say it like this'),
      h('div', { class: 'split' }, h('p', { class: 'big' }, after), speakButton(corrected, 'Listen to this sentence', 'green', 18)), punjabi(why)),
    natural && natural.trim() !== corrected.trim() ? h('div', {}, label('Americans also say'), sayLine(natural, use)) : '');
}
const compareNodes = (before, after) => [changedText(before, after, 0, 'u'), changedText(before, after, 1, 'b')];

function answer(entry, item, redraw) {
  const last = session.index + 1 >= session.items.length;
  const next = (event) => { event?.preventDefault(); session.index += 1; redraw(); };
  const nextName = last ? 'See my result' : 'Next';
  const { check } = item;
  const isRule = entry.type === 'rule';
  const parts = [title(entry, item)];
  if (check) {
    parts.push(...check.sentences.map((s, i) => checkedSentence(item.checked[i], s)));
    if (!isRule && !item.isRetry) {
      parts.push(check.meaningRight ? h('p', { class: 'knew' }, icon('check', 16), 'You knew the meaning')
        : h('section', { class: 'better' }, label('The meaning'), meaningList(entry, { examples: 1 })));
    }
  } else parts.push(h('p', { class: 'muted' }, 'No problem. Read it once more, then use it.'), isRule ? h('section', { class: 'rule-open' }, ruleBody(entry.result)) : meaningList(entry));

  const wrong = check ? check.sentences.findIndex((s) => !s.right) : 0;
  if (wrong < 0) return h('div', { class: 'test-form' }, parts, foot(h('button', { type: 'button', class: 'button', onclick: next }, nextName)));

  // Writing it once more, the right way, is what makes it stay in the head.
  const use = check ? item.checked[wrong].use : item.uses[0];
  const error = errorBox();
  const again = box('again', check ? 'Now write a new one, the right way' : `Now write a sentence with “${use}”`, { rows: '2', value: item.retry, oninput: (event) => { item.retry = event.target.value; } });
  const button = h('button', { type: 'submit', class: 'button' }, check ? 'Check again' : 'Check my sentence');
  const submit = async (event) => {
    event.preventDefault();
    if (!item.retry.trim()) return again.lastChild.focus();
    await busy(button, 'Checking…', error, async () => {
      const given = [{ use, sentence: item.retry.trim() }];
      const result = await checkAnswer(getKey(), entry, null, given);
      Object.assign(item, { check: result, checked: given, retry: '', isRetry: true });
      if (location.hash === '#/test/five') redraw();
    });
  };
  return h('form', { class: 'test-form', onsubmit: submit }, parts, again, error, foot(button, quiet(last ? 'Skip and see my result' : 'Skip', () => { if (!button.disabled) next(); })));
}

function result(redraw) {
  const list = session.items.map(({ id }) => getEntry(id)).filter(Boolean);
  const right = list.filter(({ id }) => session.right.get(id)).length;
  const { round, done, total } = testProgress();
  const error = errorBox();
  const more = h('button', { type: 'button', class: 'button', onclick: () => busy(more, 'Starting…', error, async () => { await begin(); redraw(); window.scrollTo(0, 0); }) }, 'Next 5');
  const KIND = { word: 'Word', idiom: 'Idiom', rule: 'Grammar' };
  const close = () => { session = null; goTo('#/'); };
  let message = 'The ones to practice come back soon, mixed with others.';
  if (right === list.length) message = 'Well done!';
  if (done === total) message = `You finished Round ${round}! The next test starts Round ${round + 1}, with everything again.`;
  return [h('header', { class: 'bar bar-back' }, iconButton('close', 'Close', close)), h('main', { class: 'test' },
    h('div', {}, h('h1', {}, `${right} of ${list.length} right`), h('p', { class: 'muted' }, message)),
    h('ul', { class: 'list' }, list.map((entry) => h('li', { class: 'result' }, h('a', { href: `#/entry/${entry.id}` }, h('strong', {}, entry.text), h('span', {}, KIND[entry.type])),
      session.right.get(entry.id) ? h('span', { class: 'result-right' }, icon('check', 16), 'Right') : h('span', { class: 'amber' }, 'Comes back soon')))),
    roundMeter(), error, foot(more, quiet('Done for now', close)))];
}

function five(redraw) {
  if (!session) return menu();
  // Skip items deleted since the test started.
  session.items = session.items.filter((item, i) => i < session.index || getEntry(item.id));
  if (session.index >= session.items.length) return result(redraw);
  const item = session.items[session.index];
  const entry = getEntry(item.id);
  const draw = () => { redraw(); window.scrollTo(0, 0); };
  return [testBar(), h('main', { class: 'test' }, (item.answered ? answer : question)(entry, item, draw))];
}

// ---- The user's own text ----
let draft = ''; // not checked yet
let rewriting = null; // the saved text that is being written again
const LONGEST = 180; // seconds of speech
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function ownText(startSpeaking) {
  const main = h('main', { class: 'test' });
  // True while this screen is the one on the phone.
  const here = () => main.isConnected && location.hash.startsWith('#/test/');

  function write(spoken = false) {
    const error = errorBox();
    const field = box('own', 'Tell me about your day, or anything you like', { rows: '9', maxlength: '2000', value: draft, oninput: (event) => { draft = event.target.value; } });
    const submit = (event) => {
      event.preventDefault();
      const text = draft.trim();
      if (!text) return field.lastChild.focus();
      busy(button, 'Reading your text…', error, async () => {
        const entry = await addText(text, await correctText(getKey(), text));
        draft = '';
        rewriting = null;
        if (here()) goTo(`#/entry/${entry.id}`);
      });
    };
    const button = h('button', { type: 'submit', class: 'button' }, 'Check my text');
    main.replaceChildren(h('form', { class: 'test-form', onsubmit: submit }, field,
      spoken ? h('p', { class: 'muted small' }, 'Read it once. Fix only the words I heard wrong, not your grammar.') : '', error,
      h('div', { class: 'foot with-mic' }, h('button', { type: 'button', class: 'button outline', 'aria-label': 'Speak', onclick: () => { if (!button.disabled) speak(); } }, icon('mic', 22)), button)));
  }

  async function speak() {
    const time = h('strong', { class: 'time', role: 'timer' }, '0:00');
    const hint = h('p', { class: 'muted' }, 'Getting the microphone…');
    const bars = Array.from({ length: 21 }, () => h('i'));
    const error = errorBox();
    let stop = null;
    let sound = null;
    let ticking;
    let left = false;
    const leave = () => { left = true; clearInterval(ticking); window.removeEventListener('hashchange', leave); stop?.(); };
    const button = h('button', { type: 'button', class: 'button', disabled: true, onclick: () => finish() }, 'Stop and see my text');
    main.replaceChildren(h('div', { class: 'speaking' }, h('div', { class: 'wave', 'aria-hidden': 'true' }, bars), h('div', {}, time, hint)), error,
      foot(button, quiet('Cancel', () => { leave(); write(); })),
      h('p', { class: 'muted small privacy' }, 'Google Gemini writes down what you say. Wordoo does not keep the recording.'));

    async function finish() {
      if (button.disabled) return;
      clearInterval(ticking);
      hint.textContent = 'Writing down what you said…';
      await busy(button, 'One moment…', error, async () => {
        sound ??= await stop();
        const heard = await hear(getKey(), sound.mimeType, sound.data);
        if (left) return;
        window.removeEventListener('hashchange', leave);
        draft = draft.trim() ? `${draft.trim()} ${heard}` : heard;
        write(true);
      });
      if (main.contains(button)) { button.textContent = 'Try again'; hint.textContent = 'Your recording is still here.'; }
    }

    window.addEventListener('hashchange', leave);
    const levels = bars.map(() => 0);
    try {
      stop = await record((level) => {
        levels.push(level);
        levels.shift();
        bars.forEach((bar, i) => { bar.style.height = `${8 + levels[i] * 52}px`; });
      });
    } catch (problem) {
      window.removeEventListener('hashchange', leave);
      if (left) return;
      if (!problem.kind) console.error(problem);
      write();
      main.querySelector('.error').replaceChildren(problem.kind ? problem.message : 'The microphone did not work. Please try again.');
      return;
    }
    if (left) return stop();
    button.disabled = false;
    hint.textContent = 'Listening. Take your time.';
    let seconds = 0;
    ticking = setInterval(() => {
      seconds += 1;
      time.textContent = clock(seconds);
      if (seconds >= LONGEST) finish();
    }, 1000);
  }

  if (startSpeaking) setTimeout(speak); else write();
  return [head('My own text'), main];
}

export function testView(name, redraw) {
  if (name === 'five') return five(redraw);
  if (name === 'text' || name === 'speak') return ownText(name === 'speak');
  const old = getEntry(name);
  if (old?.type === 'text') {
    if (rewriting !== name) { rewriting = name; draft = old.text; }
    return ownText(false);
  }
  return menu();
}
