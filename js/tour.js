// "How to play": a step-by-step tour that dims the screen and spotlights the part being explained.
import { h, icon } from './ui.js';

const STEPS = [
  { title: 'Welcome to DontGetFired', text: 'Survive a three-day working week. Each day you make a few decisions. Keep people\'s trust high, turn up on time and get work done, and you keep your job. Start by choosing a career stage and an office.' },
  { sel: '.choices', title: '1. Make a decision', text: 'Pick one of the options, or press A, B or C. Each one costs time and energy, and has a style tag such as On time, Heads-up, Solo or Team up.' },
  { sel: '.plate.meters', title: '2. Watch your time and energy', text: 'You get a fresh supply every morning. Hover over an option to see what it would spend on these meters before you pick it.' },
  { sel: '.crew', title: '3. Read the room', text: 'These are the people involved. The bar is their trust in you. Each person secretly likes and dislikes certain styles. Watch how they react to learn what they want.' },
  { sel: '[data-nav="people"]', title: '4. Check on people', text: 'The People panel lists what you have learned about everyone. You can also hover over a character in the office to see their trust.' },
  { sel: '[data-nav="compare"]', title: '5. Compare plans', text: 'After day 1, see how an ant-colony search would have planned your week, and try what-if settings.' },
  { title: 'Your ending', text: 'At the end of the week you get a verdict (Retained, Warning or Fired) and an ending based on how you played, plus everyone\'s real likes and dislikes. Replay to try a different style. Good luck!' }
];

const visible = (el) => el && el.getClientRects().length > 0 && !el.disabled;

export function startTour() {
  if (document.querySelector('.tour')) return;
  const steps = STEPS.filter((s) => !s.sel || visible(document.querySelector(s.sel)));
  let i = 0;
  const spot = h('div', { class: 'tour-spot' });
  const card = h('div', { class: 'tour-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tour-title' });
  const root = h('div', { class: 'tour' }, spot, card);
  document.body.append(root);

  const close = () => { root.remove(); removeEventListener('resize', place); removeEventListener('keydown', onKey); };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' && i > 0) { i--; render(); }
  };
  const next = () => { if (i < steps.length - 1) { i++; render(); } else close(); };

  function place() {
    const step = steps[i];
    const el = step.sel && document.querySelector(step.sel);
    const r = el && visible(el) ? el.getBoundingClientRect() : null;
    const pad = 8;
    if (r) {
      Object.assign(spot.style, { display: 'block', left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px`, boxShadow: '0 0 0 9999px rgba(0, 0, 0, .6)' });
    } else {
      Object.assign(spot.style, { display: 'block', left: '50%', top: '50%', width: '0px', height: '0px', boxShadow: '0 0 0 9999px rgba(0, 0, 0, .6)' });
    }
    const cw = card.offsetWidth, ch = card.offsetHeight, m = 14;
    let left, top;
    if (!r) { left = (innerWidth - cw) / 2; top = (innerHeight - ch) / 2; }
    else {
      const onRight = r.left + r.width / 2 > innerWidth / 2;
      if (r.bottom + pad + m + ch < innerHeight) { top = r.bottom + pad + m; left = onRight ? r.right - cw : r.left; } // below
      else if (r.top - pad - m - ch > m) { top = r.top - pad - m - ch; left = onRight ? r.right - cw : r.left; }      // above
      else { top = r.top + r.height / 2 - ch / 2; left = onRight ? r.left - pad - m - cw : r.right + pad + m; }       // beside
    }
    card.style.left = `${Math.max(m, Math.min(left, innerWidth - cw - m))}px`;
    card.style.top = `${Math.max(m, Math.min(top, innerHeight - ch - m))}px`;
  }

  function render() {
    const s = steps[i];
    card.replaceChildren(
      h('p', { class: 'eyebrow' }, `Step ${i + 1} of ${steps.length}`),
      h('h2', { id: 'tour-title' }, s.title),
      h('p', {}, s.text),
      h('div', { class: 'tour-dots', 'aria-hidden': 'true' }, steps.map((_, k) => h('i', { class: k === i ? 'on' : '' }))),
      h('div', { class: 'row end' },
        h('button', { class: 'pill secondary', type: 'button', onclick: close }, i === steps.length - 1 ? 'Close' : 'Skip'),
        i > 0 && h('button', { class: 'pill secondary', type: 'button', onclick: () => { i--; render(); } }, 'Back'),
        h('button', { class: 'pill', type: 'button', onclick: next }, i === steps.length - 1 ? 'Done' : 'Next', icon('arrow'))));
    place();
    card.querySelector('.pill:last-child').focus({ preventScroll: true });
  }
  addEventListener('resize', place);
  addEventListener('keydown', onKey);
  render();
}
