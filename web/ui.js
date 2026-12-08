const paths = {
  today: 'M4 5h16v15H4z M8 3v4m8-4v4M4 10h16m-12 5 2 2 5-5',
  calendar: 'M4 5h16v15H4z M8 3v4m8-4v4M4 10h16m-11 4h1m4 0h1',
  stats: 'M4 20h17M7 16v-5m5 5V5m5 11V9',
  settings: 'M4 7h8m4 0h4M4 17h3m4 0h9 M12 4h4v6h-4zM7 14h4v6H7z',
  user: 'M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21v-2a8 8 0 0 1 16 0v2',
  plus: 'M12 5v14M5 12h14',
  more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
  list: 'm3 6 2 2 3-4m3 3h10M3 15l2 2 3-4m3 3h10',
  left: 'm14 6-6 6 6 6',
  right: 'm10 6 6 6-6 6',
  close: 'm6 6 12 12M6 18 18 6'
};
export const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
  (name === 'more' ? 3.5 : 1.7) +
  '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
export const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
export const btn = (act, label, cls = 'secondary', attrs = '') =>
  `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
export const ibtn = (act, key, label) => btn(act, icon(key), 'icon-btn', `aria-label="${label}"`);
export const field = (label, control) => `<label class="field">${label}${control}</label>`;
export function options(values, value) {
  return values
    .map(
      ([k, v]) => `<option value="${esc(k)}" ${k === value ? 'selected' : ''}>${esc(v)}</option>`
    )
    .join('');
}
export const panel = (title, body, aside = '') =>
  `<section class="panel"><div class="panel-head"><h2 class="section-title">${icon('list')}${esc(title)}</h2>${aside}</div>${body}</section>`;
export const heading = (label, title, actions = '') =>
  `${label ? `<div class="eyebrow">${esc(label)}</div>` : ''}<div class="heading"><h1>${esc(title)}</h1><div class="toolbar">${actions}</div></div>`;
export function form(title, body, submit = 'Save', setup) {
  const dialog = document.querySelector('#modal');
  const container = document.querySelector('#modal-body');
  container.innerHTML = `<form><div class="dialog-head"><h2 id="modal-title">${esc(title)}</h2>${ibtn('close', 'close', 'Close')}</div>${body}<div class="actions">${btn('close', 'Cancel')}<button class="primary">${esc(submit)}</button></div></form>`;
  const el = container.querySelector('form');
  let result = null;
  for (const button of el.querySelectorAll('[data-act=close]'))
    button.onclick = () => dialog.close();
  el.onsubmit = (event) => {
    event.preventDefault();
    result = new FormData(el);
    dialog.close();
  };
  setup?.(el);
  dialog.showModal();
  return new Promise((resolve) =>
    dialog.addEventListener(
      'close',
      () => {
        container.replaceChildren();
        resolve(result);
      },
      { once: true }
    )
  );
}
