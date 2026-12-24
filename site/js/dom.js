// Tiny helpers for building screens. Text always goes in as text, never as HTML.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2).toLowerCase(), value);
    else if (name === 'value') el.value = value;
    else el.setAttribute(name, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  return el;
}

// For fixed drawings written in this code only (icons and logo).
export function drawing(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return template.content.firstElementChild;
}

const ICONS = {
  home: '<path d="M4 10.5l8-6.5 8 6.5V20h-5.5v-5.5h-5V20H4z"/>',
  idioms: '<path d="M4 5h16v11h-8.5L7 20v-4H4z"/><path d="M8.5 9h7M8.5 12h4.5"/>',
  grammar: '<path d="M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5V20"/>',
  notes: '<path d="M6 3.5h12v17H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  vocabulary: '<path d="M3.5 18L8 6l4.5 12M5 14.2h6"/><path d="M20.5 10.5V18"/><circle cx="17.3" cy="14.6" r="3.2"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  review: '<rect x="3.5" y="7.5" width="13" height="13" rx="2.5"/><path d="M8 3.5h10a2.5 2.5 0 0 1 2.5 2.5v10"/>',
  history: '<path d="M5 5h14M5 12h14M5 19h9"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  settings: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  speak: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5v-1h-11v11h1"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
};
export const icon = (name, size = 20) => drawing(`<svg class="icon icon-${name}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24">${ICONS[name]}</svg>`);

let timer;
export function toast(message, action) {
  const box = document.getElementById('toast');
  clearTimeout(timer);
  const hide = () => { box.className = ''; box.replaceChildren(); };
  box.replaceChildren(h('span', {}, message), action ? h('button', { type: 'button', onclick: () => { hide(); action.run(); } }, action.label) : '');
  box.className = 'show';
  timer = setTimeout(hide, action ? 6000 : 3500);
}
