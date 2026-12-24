// Five words or idioms at a time, with Previous and Next. Used by Vocabulary and Idioms.
import { dayKey } from '../dates.js';
import { h, icon } from '../dom.js';
import { busy, errorBox } from '../parts.js';
import { addDailyItems, dailyItems, getKey, ofType, pageCount, pageItems, todayPage } from '../store.js';

const open = { words: null, idioms: null }; // the page being looked at, until the day changes

// askMore(key, known) asks Gemini for five new ones. "extra" goes under the list.
export function dailyFive({ kind, type, row, askMore, extra = () => '' }) {
  const today = todayPage(kind);
  if (open[kind]?.day !== dayKey()) open[kind] = { day: dayKey(), page: today };
  const box = h('div', { class: 'stack daily' });

  function pager(page) {
    const go = (to) => { open[kind].page = to; draw(); window.scrollTo(0, 0); };
    return h('nav', { class: 'pager', 'aria-label': 'More pages' },
      h('button', { type: 'button', class: 'text-button', disabled: page === 0, onclick: () => go(page - 1) }, icon('left', 16), 'Previous'),
      h('span', {}, page === today ? 'Today' : `Page ${page + 1}`),
      h('button', { type: 'button', class: 'text-button', disabled: page >= pageCount(kind), onclick: () => go(page + 1) }, 'Next', icon('right', 16)));
  }

  // The page after the last one is empty until Gemini fills it.
  function fill(page) {
    const error = errorBox();
    const button = h('button', { type: 'button', class: 'button outline', onclick: load }, 'Try again');
    async function load() {
      await busy(button, 'Finding 5 new ones…', error, async () => {
        const known = [...dailyItems(kind), ...ofType(type)].map((item) => item.text);
        if (!await addDailyItems(kind, await askMore(getKey(), known))) throw Object.assign(new Error('Gemini sent only ones you already have. Try again.'), { kind: 'bad' });
        if (box.isConnected && open[kind].page === page) draw();
      });
    }
    load();
    return [error, button];
  }

  function draw() {
    const { page } = open[kind];
    const items = pageItems(kind, page);
    box.replaceChildren(...[
      items.length ? [h('ul', { class: 'list' }, items.map((item) => row(item))), extra(items, draw)] : fill(page), pager(page),
    ].flat(Infinity).filter(Boolean));
  }

  draw();
  return box;
}
