// Small DOM helpers for the HTML UI layer: elements, icons, modals and the search chart.
// Everything user-provided is inserted as text, never as HTML.

// Lucide outline icons (24px grid, 2px stroke). See DESIGN.md section 2b.
const ICONS = {
  house: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  briefcase: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  volumeoff: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><path d="M12 15V3"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>'
};

export function icon(name, extra = '') {
  const span = document.createElement('span');
  span.className = `ico ${extra}`.trim();
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name] || ''}</svg>`;
  return span;
}

// Fill static placeholders written as <span class="ico" data-icon="name"></span>.
export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[el.dataset.icon] || ''}</svg>`;
  });
}

// h('button', { class: 'pill', onclick: fn }, 'Text', childNode, ...)
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === false || c == null) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export const fmt = (n) => (Math.round(n * 10) / 10).toFixed(1);
export const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

export function bar(value, tone = '') {
  return h('div', { class: `bar ${tone}`, role: 'img', 'aria-label': `${fmt(value)} out of 100` },
    h('i', { style: `width:${Math.max(0, Math.min(100, value))}%` }));
}

// Character-card portrait: the same blocky face, hair and shirt as the 3D model (js/render/models.js).
export function portrait(cast, i) {
  const boss = cast[i].kind === 'boss';
  const n = boss ? i : cast.slice(0, i).filter((p) => p.kind !== 'boss').length; // colleagues are numbered on their own
  const shirt = boss ? '#191919' : ['#2F6FEB', '#2FB36D', '#9B5DE5', '#E07A5F', '#70B5F9', '#E5484D'][n % 6];
  const hair = ['#191919', '#8A6440', '#B98B5E'][n % 3];
  const span = h('span', { class: `portrait ${boss ? 'boss' : ''}`, 'aria-hidden': 'true' });
  span.innerHTML = `<svg viewBox="0 0 48 56"><path fill="${shirt}" d="M8 40h32v16H8z"/>`
    + (boss ? '<path fill="#fff" d="M18 40h12v16H18z"/><path fill="#E5484D" d="M22 40h4v14h-4z"/>' : '')
    + `<path fill="#F3F2EF" d="M10 12h28v28H10z"/><path fill="${hair}" d="M8 6h32v11H8zM8 17h6v12H8z"/>`
    + '<path fill="#191919" d="M18 23h4v7h-4zM29 23h4v7h-4z"/></svg>';
  return span;
}

const FOCUSABLE ='summary, button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';
const stack = [];

// Accessible modal dialog: focus moves in, Tab is trapped, Escape closes, focus returns on close.
export function openModal({ title, narrow = false, dismissible = true, onClose, build }) {
  const opener = document.activeElement;
  const root = document.getElementById('modal-root');
  const id = `modal-title-${Date.now()}`;
  const body = h('div', {});
  const api = { close, body };
  const head = h('div', { class: 'modal-head' }, h('h2', { id }, title),
    dismissible && h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: () => close() }, icon('x')));
  const modal = h('div', { class: `modal${narrow ? ' narrow' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id }, head, body);
  const scrim = h('div', { class: 'scrim' }, modal);
  let closed = false;

  function close(reason) {
    if (closed) return;
    closed = true;
    scrim.remove();
    stack.splice(stack.indexOf(api), 1);
    document.removeEventListener('keydown', onKey, true);
    if (onClose) onClose(reason);
    if (opener && document.contains(opener)) opener.focus();
  }
  function onKey(e) {
    if (stack[stack.length - 1] !== api) return;
    if (e.key === 'Escape' && dismissible) { e.preventDefault(); close('escape'); return; }
    if (e.key !== 'Tab') return;
    const items = [...modal.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length); // skip folded content
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!modal.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  }
  if (dismissible) scrim.addEventListener('mousedown', (e) => { if (e.target === scrim) close('scrim'); });
  document.addEventListener('keydown', onKey, true);
  stack.push(api);
  root.append(scrim);
  build(body, api);
  const auto = modal.querySelector('[autofocus]') || modal.querySelector(FOCUSABLE);
  if (auto) auto.focus();
  return api;
}

export const modalOpen = () => stack.length > 0;

// Best-so-far score against path evaluations for both methods, drawn from real search snapshots.
export function drawChart(canvas, { aco, random, player, budget }) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const ht = canvas.clientHeight;
  if (!w || !ht) return;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(ht * dpr);
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, ht);
  const pad = { l: 44, r: 12, t: 12, b: 42 };
  const all = [...(aco || []), ...(random || [])];
  if (player != null) all.push(player);
  let lo = all.length ? Math.min(...all) : 0;
  let hi = all.length ? Math.max(...all) : 100;
  if (hi - lo < 4) { lo -= 2; hi += 2; }
  lo = Math.max(0, Math.floor(lo - 1));
  hi = Math.min(100, Math.ceil(hi + 1));
  const X = (i) => pad.l + ((w - pad.l - pad.r) * i) / budget;
  const Y = (v) => ht - pad.b - ((ht - pad.t - pad.b) * (v - lo)) / (hi - lo);

  g.font = '12px -apple-system, "Segoe UI", sans-serif';
  g.fillStyle = '#666666';
  g.strokeStyle = '#E0DFDC';
  g.lineWidth = 1;
  g.setLineDash([]);
  for (let k = 0; k <= 4; k++) {
    const v = lo + ((hi - lo) * k) / 4;
    g.beginPath(); g.moveTo(pad.l, Y(v)); g.lineTo(w - pad.r, Y(v)); g.stroke();
    g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText(v.toFixed(0), pad.l - 6, Y(v));
  }
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let k = 0; k <= 4; k++) g.fillText(String(Math.round((budget * k) / 4)), X((budget * k) / 4), ht - pad.b + 6);
  g.fillText('plans evaluated', (w + pad.l) / 2, ht - 16);

  function line(data, color, dash, width) {
    if (!data || !data.length) return;
    g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash);
    g.beginPath();
    data.forEach((v, i) => {
      const x = X(i + 1);
      if (i === 0) g.moveTo(x, Y(v));
      else { g.lineTo(x, Y(data[i - 1])); g.lineTo(x, Y(v)); } // step line: best-so-far only jumps
    });
    g.stroke();
  }
  if (player != null) {
    g.strokeStyle = '#8A5A00'; g.lineWidth = 2; g.setLineDash([2, 4]);
    g.beginPath(); g.moveTo(pad.l, Y(player)); g.lineTo(w - pad.r, Y(player)); g.stroke();
  }
  line(random, '#666666', [6, 4], 2);
  line(aco, '#0A66C2', [], 3);
  g.setLineDash([]);
}
