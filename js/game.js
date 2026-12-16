// DontGetFired game flow: level select, name pop-up, decisions, day recap, results and the
// Compare plans panel. All scoring goes through js/sim.js; the 3D office is driven through the
// renderer API in docs/rendering.md and the game keeps working if that view cannot start.

import { LEVELS } from './levels/index.js';
import { DIFFICULTIES, TRIALS, DEFAULT_TRAITS, makeProfile, evaluate, trace, feasible, enumerate, rollPrefs, ending } from './sim.js';
import { makeRng } from './rng.js';
import { play, toggleMute, isMuted } from './sfx.js';
import { startTour } from './tour.js';
import { drawCard } from './share.js';
import { playCutscene } from './cutscene.js';
import { runSearch, ACO_DEFAULTS } from './aco.js';
import { h, icon, hydrateIcons, openModal, modalOpen, drawChart, fmt, signed, bar, portrait } from './ui.js';

const ROOM_NAMES = {
  lobby: 'Lobby', openOffice: 'Open Office', meetingRoom: 'Meeting Room', managerOffice: "Manager's Office",
  breakRoom: 'Break Room', boardRoom: 'Board Room', directorOffice: "Director's Office"
};
const AGES = ['Not set', '19', '22', '26', '34', '45', '58'];
const STORE_KEY = 'dontgetfired.progress';
const GAME_URL = 'https://mewhacks.github.io/dont-get-fired/';
const BUDGET = ACO_DEFAULTS.ants * ACO_DEFAULTS.iterations;

// A friend's "beat my score" link: ?beat=82&by=Hana&level=1&stage=intern. Anyone can edit a URL, so check every part.
const challenge = (() => {
  const q = new URLSearchParams(location.search);
  const score = Number(q.get('beat') ?? NaN), level = Number(q.get('level') ?? 1), stage = q.get('stage');
  if (!Number.isInteger(score) || score < 0 || score > 100) return null;
  return { score, by: (q.get('by') || '').trim().slice(0, 24) || 'A friend',
    level: LEVELS.find((l) => l.number === level) || LEVELS[0], stage: Object.hasOwn(DIFFICULTIES, stage) ? stage : 'intern' };
})();

const panel = document.getElementById('panel');
const menu = document.getElementById('menu');
const worldEl = document.getElementById('world');
const hud = document.getElementById('hud');
const worldStatus = document.getElementById('world-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- saved progress ----------

function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    return { cleared: p.cleared || {}, unlockAll: !!p.unlockAll };
  } catch { return { cleared: {}, unlockAll: false }; }
}
function saveProgress() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch { /* private mode: progress lasts for this visit only */ }
}
const progress = loadProgress();
const isUnlocked = (i) => i === 0 || progress.unlockAll || !!progress.cleared[LEVELS[i - 1].id];

// ---------- game state ----------

// The player's name and age are asked once, then remembered in this browser.
function savedPlayer() {
  try {
    const p = JSON.parse(localStorage.getItem('dgf-player'));
    if (p && typeof p.name === 'string') return { name: p.name, age: AGES.includes(p.age) ? p.age : AGES[0], named: true };
  } catch { /* corrupt or blocked storage: ask again */ }
  return { name: 'Alex', age: AGES[0], named: false };
}
const game = {
  screen: 'levels',
  difficulty: 'intern',
  level: null, profile: null,
  ...savedPlayer(),
  prefs: null, known: [], // hidden likes/dislikes per person, and what the player has seen so far
  plan: [], live: null, // live = trace of the plan so far under the Routine trial
  runId: 0, // bumped on every new run so late callbacks from an old run are ignored
  seed: 1
};
let searchToken = null;

// ---------- renderer (optional) ----------

const noop = () => {};
const stub = { loadLevel: noop, moveActor: async () => {}, gather: async () => {}, sendHome: async () => {},
  setHighlight: noop, showBubble: noop, popText: noop, setInset: noop, onHover: noop, setIdle: noop, resize: noop, dispose: noop };
let renderer = stub;

async function initRenderer() {
  try {
    const mod = await import('./render/index.js');
    renderer = mod.createRenderer({
      canvas: document.getElementById('world-canvas'),
      overlay: document.getElementById('world-overlay'),
      reducedMotion
    });
    renderer.onHover(showHoverCard);
    // The world element slides and resizes between the menu and play layouts; keep the view fitted.
    new ResizeObserver(() => renderer.resize()).observe(worldEl);
    window.addEventListener('resize', () => renderer.resize());
  } catch (err) {
    console.warn('3D view unavailable, continuing without it.', err);
    renderer = stub;
    worldStatus.classList.remove('sr'); // the one status message sighted players need to see
    say('The 3D office view could not start on this device. The game still works from the panel.');
  }
}
// A walk must never block the game: give up waiting after a few seconds.
const settle = (p) => Promise.race([Promise.resolve(p).catch(noop), new Promise((r) => setTimeout(r, 7000))]);
function draw(fn) { try { return fn(); } catch (err) { console.warn(err); return undefined; } }
function say(text) { worldStatus.textContent = text; }

// ---------- small view helpers ----------

// 'menu': office full screen behind the main menu. 'play': office moved aside, decision box in.
function setMode(mode) {
  if (document.body.dataset.mode !== mode && !reducedMotion) wipe();
  document.body.dataset.mode = mode;
  fitWorld();
}
// A blue sheet sweeps across when moving between the menu and the office.
function wipe() {
  const sheet = h('div', { class: 'wipe', 'aria-hidden': 'true' });
  sheet.addEventListener('animationend', () => sheet.remove());
  document.body.append(sheet);
}
// The canvas is always full screen; the office is centred in the space the decision card leaves free.
function fitWorld() {
  const narrow = window.matchMedia('(max-width: 860px)').matches;
  const play = document.body.dataset.mode === 'play';
  const side = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--side'), 10) || 430;
  // On a phone the office sits in the top part: above the decision sheet, or above the menu.
  const below = play ? panel.offsetHeight : window.innerHeight * 0.45;
  draw(() => renderer.setInset(play && !narrow ? side + 16 : 0, narrow ? Math.round(below) : 0));
}
window.addEventListener('resize', () => { if (document.body.dataset.mode === 'play') fitWorld(); });

// Hover card over an office character: role, trust, and what you have learned about them.
const hoverCard = h('div', { class: 'hover-card', hidden: true });
document.body.append(hoverCard);
function showHoverCard(id, x, y) {
  const idx = game.profile && game.screen !== 'levels' ? game.level.cast.findIndex((p) => p.id === id) : -1;
  if (idx < 0) { hoverCard.hidden = true; return; }
  const p = game.level.cast[idx], t = game.live.state.trust[idx], kn = game.known[idx];
  hoverCard.replaceChildren(
    h('strong', {}, p.name), h('span', { class: 'muted' }, ` ${p.title}${p.kind === 'boss' ? ' (boss)' : ''}`),
    h('div', { class: 'kv' }, h('span', {}, 'Trust'), bar(t, mood(t)), h('span', { class: 'px' }, String(t))),
    h('p', { class: 'learn' }, kn.like ? [icon('heart', 's16'), `Likes ${PHRASE.like[kn.like]}`] : 'Likes: not known yet'),
    h('p', { class: 'learn' }, kn.dislike ? [icon('alert', 's16'), `Dislikes ${PHRASE.dislike[kn.dislike]}`] : 'Dislikes: not known yet'));
  hoverCard.hidden = false;
  const w = hoverCard.offsetWidth, ht = hoverCard.offsetHeight;
  hoverCard.style.left = `${Math.max(8, Math.min(x + 16, window.innerWidth - w - 8))}px`;
  hoverCard.style.top = `${Math.max(8, Math.min(y + 16, window.innerHeight - ht - 8))}px`;
}

function setPanel(...nodes) {
  panel.replaceChildren(...nodes.flat().filter(Boolean));
  panel.scrollTop = 0;
  if (!modalOpen()) panel.focus({ preventScroll: true });
}
const chip = (text, tone = '', ico) => h('span', { class: `chip ${tone}` }, ico && icon(ico, 's16'), text);
const pill = (text, onclick, extra = {}) => h('button', { class: `pill ${extra.secondary ? 'secondary' : ''} ${extra.big ? 'big' : ''}`, type: 'button', onclick, disabled: extra.disabled, autofocus: extra.autofocus }, extra.icon && icon(extra.icon), text);
const verdictTag = (v) => h('span', { class: `verdict ${v}` }, icon(v === 'Retained' ? 'check' : v === 'Warning' ? 'alert' : 'x', 's16'), v);
const castName = (i) => game.level.cast[i].name;
const pips = (on, total, kind, label, now = -1, ghost = 0) => h('span', { class: `pips ${kind}`, role: 'img', 'aria-label': label },
  Array.from({ length: total }, (_, i) => h('i', { class: i < on ? (i >= on - ghost ? 'on ghost' : 'on') : i === now ? 'now' : '' })));

function levelMeta(level) {
  const bosses = level.cast.filter((p) => p.kind === 'boss').length;
  const colleagues = level.cast.length - bosses;
  const slots = level.days[0].slots.length;
  const meetings = level.days[0].slots.filter((s) => s.type === 'meeting').length;
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  return `${count(bosses, 'boss', 'bosses')}, ${count(colleagues, 'colleague', 'colleagues')}, ${count(slots, 'decision', 'decisions')} a day, ${count(meetings, 'meeting', 'meetings')}`;
}

function renderHud(cost = {}) {
  if (game.screen === 'levels' || !game.profile) { hud.hidden = true; return; }
  const s = game.live.state;
  const perDay = game.level.days[0].slots.length;
  // The rules refill time and energy the moment a day closes. The HUD keeps showing what was
  // left until the next day is actually started.
  const closed = game.holdDay || s.days.length === game.profile.dayCount;
  const day = closed ? s.days.length : s.days.length + 1;
  const inDay = closed ? perDay : game.plan.length - s.days.length * perDay;
  const b = game.level.budgets;
  const today = game.live.steps.filter((st) => st.day === day - 1);
  const left = (kind) => (closed ? b[kind] - today.reduce((sum, st) => sum + st[kind], 0) : s[kind]);
  hud.hidden = false;
  hud.replaceChildren(
    h('div', { class: 'plate who' },
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, game.name.charAt(0).toUpperCase()),
      h('div', {}, h('div', { class: 'hud-name' }, game.name), h('div', { class: 'hud-role px' }, `${game.profile.difficulty.label} / LV ${game.level.number}`))),
    h('div', { class: 'res day', role: 'img', title: 'Day', 'aria-label': `Day ${day} of ${game.profile.dayCount}, ${inDay} of ${perDay} decisions made today` },
      h('span', { class: 'res-ico' }, icon('calendar')),
      h('strong', {}, `${day}/${game.profile.dayCount}`),
      h('span', { class: 'pips slots', 'aria-hidden': 'true' }, Array.from({ length: perDay }, (_, i) => h('i', { class: i < inDay ? 'on' : i === inDay ? 'now' : '' })))),
    h('div', { class: 'meters' }, resource('time', 'clock', 'Time', left('time'), b.time, cost.time), resource('energy', 'zap', 'Energy', left('energy'), b.energy, cost.energy))
  );
}

// A game-style counter: coloured icon, the number left, a fill bar, and what a hovered choice would take.
function resource(kind, ico, label, left, max, spend) {
  return h('div', { class: `res ${kind}`, role: 'img', title: label, 'aria-label': `${label} ${left} of ${max}` },
    h('span', { class: 'res-ico' }, icon(ico)),
    h('strong', {}, String(left)),
    h('span', { class: 'res-bar' }, h('i', { style: `width:${(100 * left) / max}%` })),
    spend > 0 && h('em', {}, `-${spend}`));
}

function updateNav() {
  const inRun = !!game.profile && game.screen !== 'levels';
  document.querySelector('[data-nav="people"]').disabled = !inRun;
}

function stepsBar(done, total) {
  return h('div', { class: 'steps', role: 'img', 'aria-label': `Decision ${Math.min(done + 1, total)} of ${total} today` },
    Array.from({ length: total }, (_, i) => h('span', { class: i < done ? 'done' : i === done ? 'now' : '' })));
}

// ---------- main menu: title, then career stage, then office ----------

const TIERS = { intern: 'EASY', freshGraduate: 'NORMAL', experienced: 'HARD' };
let menuLevel = 0;

function showMenu(step = 'title') {
  cancelSearch();
  game.runId++;
  game.screen = 'levels';
  game.profile = null;
  setMode('menu');
  renderHud(); updateNav();
  panel.replaceChildren();
  say('');
  const highest = Math.max(0, LEVELS.findLastIndex((_, i) => isUnlocked(i)));
  if (!isUnlocked(menuLevel)) menuLevel = highest;
  const preview = (level) => draw(() => { renderer.loadLevel(level, { name: 'You' }); renderer.setHighlight(null); renderer.setIdle(true); });
  let card;

  if (step === 'title') {
    preview(LEVELS.at(-1)); // the biggest office makes the best backdrop
    card = h('div', { class: 'menu-card hero' },
      h('h1', { class: 'logo' }, 'Dont', h('br'), 'Get', h('br'), 'Fired'),
      h('p', { class: 'tagline' }, challenge ? `${challenge.by} scored ${challenge.score}. Can you beat it?` : 'Would you survive 3 days at work?'),
      h('div', { class: 'menu-actions' },
        pill(challenge ? 'Accept the challenge' : 'Play now', quickPlay, { big: true, icon: 'arrow' }),
        pill('Choose a level', () => toStep('stage'), { secondary: true, icon: 'house' }),
        pill('SDG 8: decent work', openSdg, { secondary: true, icon: 'globe' })),
      h('p', { class: 'fine' }, 'Everything here is fictional: the people, the review and the firing risk.'));
  } else if (step === 'stage') {
    preview(LEVELS.at(-1));
    card = h('div', { class: 'menu-card wide' },
      h('h1', { class: 'menu-title' }, 'Choose your career stage'),
      h('div', { class: 'stages' }, Object.values(DIFFICULTIES).map((d) => h('button', { class: 'stage-btn', type: 'button',
        onclick: () => { game.difficulty = d.id; toStep('levels'); } },
        h('span', { class: 'tier' }, TIERS[d.id]), h('strong', {}, d.label), h('span', { class: 'blurb' }, d.blurb.replace(/^(Easiest|Balanced|Hardest)\. /, ''))))),
      h('div', { class: 'menu-foot' }, pill('Back', () => toStep('title'), { secondary: true })));
  } else {
    const info = h('div', { class: 'level-info', 'aria-live': 'polite' });
    const play = pill('Play', () => (game.named ? startRun(LEVELS[menuLevel]) : askName(LEVELS[menuLevel])), { big: true, icon: 'arrow' });
    const tiles = LEVELS.map((level, i) => {
      const open = isUnlocked(i);
      return h('button', { class: `tile ${progress.cleared[level.id] ? 'cleared' : ''}`, type: 'button', disabled: !open, 'aria-pressed': 'false',
        'aria-label': `Level ${level.number}: ${level.title}${open ? (progress.cleared[level.id] ? ', survived' : '') : ', locked'}`,
        onclick: () => select(i) },
        open ? String(level.number) : icon('lock'), h('small', {}, open ? (progress.cleared[level.id] ? 'DONE' : 'OPEN') : 'LOCKED'));
    });
    const select = (i) => {
      menuLevel = i;
      tiles.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
      const level = LEVELS[i];
      info.replaceChildren(h('h3', {}, `Level ${level.number}: ${level.title}`), h('p', {}, level.summary), h('p', { class: 'muted' }, levelMeta(level)));
      preview(level);
    };
    card = h('div', { class: 'menu-card wide' },
      h('h1', { class: 'menu-title' }, 'Choose an office'),
      h('p', {}, `${DIFFICULTIES[game.difficulty].label}. Survive a three-day week to open the next office.`),
      h('ol', { class: 'tiles' }, tiles.map((t) => h('li', {}, t))),
      info,
      h('div', { class: 'menu-foot' },
        pill('Back', () => toStep('stage'), { secondary: true }),
        game.named && pill(`Playing as ${game.name}: change`, () => askName(LEVELS[menuLevel]), { secondary: true }),
        h('label', { class: 'check' },
          h('input', { type: 'checkbox', checked: progress.unlockAll, onchange: (e) => { progress.unlockAll = e.target.checked; saveProgress(); showMenu('levels'); } }),
          'Unlock all (demo)'),
        play));
    select(menuLevel);
  }
  menu.classList.toggle('hero', step === 'title');
  menu.replaceChildren(card);
  if (!modalOpen()) (card.querySelector('.tile[aria-pressed="true"]') || card.querySelector('button'))?.focus({ preventScroll: true });
}

// Straight into the first decision: no career, office or name screens. The name is asked when sharing.
function quickPlay() {
  game.difficulty = challenge?.stage || 'intern';
  try { localStorage.setItem('dgf-tour', '1'); } catch { /* storage blocked */ }
  startRun(challenge?.level || LEVELS[0]);
}

function toStep(step) {
  menu.firstElementChild?.classList.add('leaving');
  setTimeout(() => showMenu(step), reducedMotion ? 0 : 220);
}

function askName(level) {
  openModal({
    title: 'Name your character', narrow: true,
    build(body, modal) {
      const input = h('input', { type: 'text', id: 'char-name', maxlength: '32', autocomplete: 'off', autofocus: true, placeholder: 'Alex', value: game.named ? game.name : '' });
      const age = h('select', { id: 'char-age' }, AGES.map((a) => h('option', { value: a }, a)));
      age.value = game.age;
      const go = (name) => { modal.close('start'); startRun(level, name, age.value); };
      body.append(h('form', { onsubmit: (e) => { e.preventDefault(); go(input.value); } },
        h('div', { class: 'field' }, h('label', { for: 'char-name' }, 'Character name'), input),
        h('div', { class: 'field', style: 'margin-top:12px' }, h('label', { for: 'char-age' }, 'Fictional avatar age (optional)'), age),
        h('p', { class: 'muted', style: 'margin-top:12px' }, 'Name and age are only labels. They have 0% weight in the review.'),
        h('div', { class: 'row end', style: 'margin-top:16px' },
          h('button', { class: 'pill secondary', type: 'button', onclick: () => go('') }, 'Use default name'),
          h('button', { class: 'pill', type: 'submit' }, 'Start Day 1'))));
    }
  });
}

// ---------- a run ----------

function startRun(level, rawName, age) {
  cancelSearch();
  game.runId++;
  game.level = level;
  if (rawName !== undefined) {
    game.name = String(rawName).trim().slice(0, 32) || 'Alex';
    game.age = age || AGES[0];
    game.named = true;
    try { localStorage.setItem('dgf-player', JSON.stringify({ name: game.name, age: game.age })); } catch { /* storage blocked: still fine for this session */ }
  }
  game.prefs = rollPrefs(level, makeRng((Math.random() * 2 ** 32) >>> 0)); // new personalities every run
  game.known = level.cast.map(() => ({}));
  game.profile = makeProfile(level, game.difficulty, undefined, game.prefs); // live settings are frozen here
  game.plan = [];
  game.live = trace(game.profile, game.plan);
  game.seed = 1000 + level.number;
  game.screen = 'play';
  setMode('play'); // the office slides aside and the decision box comes in
  draw(() => { renderer.loadLevel(level, { name: game.name }); renderer.setIdle(true); });
  renderHud(); updateNav();
  enterSlot(0);
}

async function enterSlot(i) {
  const run = game.runId;
  const entry = game.profile.slots[i];
  const slot = entry.slot;
  const room = ROOM_NAMES[slot.room] || slot.room;
  game.screen = 'play';
  game.holdDay = false; // a new day refills only now
  renderHud();
  say(`${game.name} is walking to the ${room}.`);
  setPanel(h('div', { class: 'card walking' },
    h('p', { class: 'eyebrow' }, `Day ${entry.day + 1} / ${slot.title}`),
    stepsBar(entry.indexInDay, game.level.days[entry.day].slots.length),
    h('h2', {}, `To the ${room}`, h('span', { class: 'dots', 'aria-hidden': 'true' }, '...')),
    h('div', { class: 'row end' }, pill('Skip', () => { if (run === game.runId && game.plan.length === i) showDecision(i); }, { secondary: true, icon: 'arrow' }))));
  draw(() => renderer.setHighlight(slot.room));
  const walkers = slot.type === 'meeting' ? ['player', ...(slot.with || [])] : ['player'];
  await settle(draw(() => (walkers.length > 1 ? renderer.gather(walkers, slot.room) : renderer.moveActor('player', slot.room))));
  if (run !== game.runId || game.plan.length !== i || game.screen !== 'play') return;
  if (panel.querySelector('.choices')) return; // the walk was skipped
  showDecision(i);
}

const STYLE_UI = {
  prompt: ['clock', 'On time'], upfront: ['bell', 'Heads-up'], late: ['alert', 'Late'],
  solo: ['user', 'Solo'], team: ['users', 'Team up'], skip: ['x', 'Skip']
};
const mood = (t) => (t >= 65 ? 'good' : t < 40 ? 'bad' : 'warn');

// Who is in the room: avatar, live trust bar, and what you have learned about them (or a "?").
function peopleStrip(ids) {
  const trust = game.live.state.trust;
  const cast = ids.map((id) => game.level.cast.findIndex((p) => p.id === id)).filter((i) => i >= 0);
  if (!cast.length) return null;
  return h('div', { class: 'crew' }, cast.map((i) => {
    const p = game.level.cast[i], kn = game.known[i];
    return h('div', { class: `mate ${mood(trust[i])}` },
      portrait(game.level.cast, i),
      h('div', { class: 'mate-body' },
        h('div', {}, h('strong', {}, p.name), h('span', { class: 'muted' }, ` ${p.title}`)),
        bar(trust[i], mood(trust[i])),
        h('div', { class: 'traits-row' },
          chip(kn.like ? PHRASE.like[kn.like] : 'Likes ?', 'good', 'heart'),
          chip(kn.dislike ? PHRASE.dislike[kn.dislike] : 'Dislikes ?', 'bad', 'alert'))));
  }));
}

function showDecision(i) {
  const entry = game.profile.slots[i];
  const slot = entry.slot;
  const ok = feasible(game.profile, game.live.state, i);
  const s = game.live.state;
  say(`${ROOM_NAMES[slot.room] || slot.room}: ${slot.title}.`);

  const buttons = slot.choices.map((c, k) => {
    const why = !ok[k] && (c.time > s.time && c.energy > s.energy ? 'Not enough time or energy'
      : c.time > s.time ? 'Not enough time' : 'Not enough energy');
    const [ico, word] = STYLE_UI[entry.choices[k].style];
    const preview = (on) => () => renderHud(on ? { time: c.time, energy: c.energy } : {});
    return h('button', { class: `choice style-${entry.choices[k].style}`, type: 'button', disabled: !ok[k],
      onclick: () => commit(i, k), onmouseenter: preview(true), onfocus: (e) => { if (e.target.matches(':focus-visible')) preview(true)(); }, onmouseleave: preview(false), onblur: preview(false) },
      h('span', { class: 'key px', 'aria-hidden': 'true' }, 'ABC'[k]),
      h('span', { class: 'choice-label' }, c.label),
      h('span', { class: 'style-tag' }, icon(ico, 's16'), word),
      h('span', { class: 'cost' },
        h('span', { class: 'cost-i', title: 'Time' }, icon('clock', 's16'), pips(c.time, Math.max(c.time, 1), 'time', `${c.time} time`)),
        h('span', { class: 'cost-i', title: 'Energy' }, icon('zap', 's16'), pips(c.energy, Math.max(c.energy, 1), 'energy', `${c.energy} energy`)),
        slot.type !== 'task' && c.late > 0 && h('span', { class: 'late' }, icon('alert', 's16'), `${c.late}m late`),
        why && h('span', { class: 'late' }, icon('lock', 's16'), why)));
  });

  setPanel(h('div', { class: 'card' },
    h('p', { class: 'eyebrow' }, `Day ${entry.day + 1} / ${ROOM_NAMES[slot.room] || slot.room}`),
    stepsBar(entry.indexInDay, game.level.days[entry.day].slots.length),
    h('h2', {}, slot.title),
    h('p', { class: 'say' }, slot.situation),
    peopleStrip(slot.with || []),
    h('div', { class: 'choices', role: 'group', 'aria-label': 'Your options' }, buttons)));
  buttons.find((b) => !b.disabled)?.focus({ preventScroll: true });
  renderHud(); // that automatic focus must not show a cost before the player has pointed at anything
  // First time ever: offer the tour once the decision card has slid into place.
  if (!localStorage.getItem('dgf-tour')) { localStorage.setItem('dgf-tour', '1'); setTimeout(startTour, 900); }
}

function commit(i, k) {
  if (k < 0 || game.plan.length !== i) return; // a choice can only be committed once
  const run = game.runId;
  const slot = game.profile.slots[i].slot;
  const choice = slot.choices[k];
  game.plan.push(k);
  game.live = trace(game.profile, game.plan);
  const step = game.live.steps[i];
  game.holdDay = step.dayClosed;
  renderHud({ time: step.time, energy: step.energy }); updateNav(); // show what that choice took

  const speaker = (slot.with || [])[0];
  draw(() => {
    if (!speaker) return;
    const words = choice.outcome.split(/[.,;]/)[0].split(' ');
    let line = '';
    for (const w of words) { if ((line + ' ' + w).length > 36) { line += '...'; break; } line = line ? `${line} ${w}` : w; }
    renderer.showBubble(speaker, line);
  });
  say(choice.outcome);

  const ch = entryChoice(i, k);
  const effects = [];
  const reactions = [];
  for (const [idx, d] of ch.pref) {
    const kind = d > 0 ? 'like' : 'dislike';
    const first = !game.known[idx][kind];
    game.known[idx][kind] = ch.style;
    reactions.push(h('p', { class: `react ${d > 0 ? 'good' : 'bad'}` }, icon(d > 0 ? 'heart' : 'alert', 's16'),
      `${castName(idx)} ${d > 0 ? 'liked' : 'disliked'} that.`, first ? ` Now you know: ${d > 0 ? 'likes' : 'dislikes'} ${PHRASE[kind][ch.style]}.` : ''));
    draw(() => renderer.showBubble(game.level.cast[idx].id, d > 0 ? 'Nice!' : 'Hmm...', 2200));
    setTimeout(() => play(d > 0 ? 'like' : 'dislike'), 350);
  }
  let net = 0;
  step.trustDelta.forEach((d, idx) => {
    if (d === 0) return;
    net += d;
    effects.push(chip(`${castName(idx)} ${signed(d)}`, d > 0 ? 'good' : 'bad', d > 0 ? 'heart' : 'alert'));
    draw(() => renderer.popText(game.level.cast[idx].id, signed(d), d > 0 ? 'good' : 'bad'));
  });
  if (ch.work > 0) {
    effects.push(chip(`Work +${ch.work}`, 'good', 'briefcase'));
    draw(() => renderer.popText('player', `WORK +${ch.work}`, 'good'));
  }
  if (step.late > 0) {
    effects.push(chip(`${step.late}m late`, 'warn', 'clock'));
    draw(() => renderer.popText('player', `${step.late}m LATE`, 'bad'));
  }
  else if (slot.type !== 'task') effects.push(chip('On time', 'good', 'clock'));
  worldEl.classList.remove('fx-good', 'fx-bad');
  void worldEl.offsetWidth; // restart the animation
  worldEl.classList.add(step.scoreDelta >= 0 && net >= 0 ? 'fx-good' : 'fx-bad');

  const delta = Number(fmt(step.scoreDelta));
  const next = () => { if (run !== game.runId) return; if (step.dayClosed) showRecap(step.day); else enterSlot(i + 1); };
  const upbeat = step.scoreDelta >= 0 && net >= 0;
  play(upbeat ? 'good' : 'bad');
  setPanel(h('div', { class: `card outcome ${upbeat ? 'good' : 'bad'}` },
    h('p', { class: 'banner' }, icon(upbeat ? 'check' : 'alert'), upbeat ? ['Nice call!', 'Well played!', 'Smooth!'][i % 3] : ['Ouch.', 'That stung.', 'Rough one.'][i % 3]),
    h('p', { class: 'eyebrow' }, `Day ${step.day + 1} / ${slot.title}`),
    h('h2', {}, ch.label),
    h('p', { class: 'say' }, ch.outcome),
    h('div', { class: `score-pop ${delta >= 0 ? 'good' : 'bad'}`, role: 'status' }, h('span', { class: 'px' }, 'SCORE'), h('strong', {}, signed(delta))),
    step.ruleFired && h('p', {}, chip('Trust rule', 'warn', 'alert'), ' ', ch.rule.note),
    reactions,
    h('div', { class: 'row' }, effects),
    h('div', { class: 'row end' }, pill(step.dayClosed ? 'Day review' : 'Next', next, { icon: 'arrow', autofocus: true }))));
  panel.querySelector('.pill')?.focus({ preventScroll: true });
}

const entryChoice = (i, k) => game.profile.slots[i].choices[k];
const PHRASE = {
  like: { prompt: 'punctual, prepared people', upfront: 'early heads-ups', solo: 'self-reliant work', team: 'working together' },
  dislike: { late: 'lateness', skip: 'skipped work', solo: 'people going it alone' }
};
const BLURB = {
  'Lone Wolf': 'You did it yourself, every time.',
  'Team Player': 'You pulled people in and shared the load.',
  'Clockwork': 'You were on time and ready, day after day.',
  'Straight Talker': 'You told people early when things slipped.',
  'Corner-Cutter': 'You skipped or arrived late more often than not.'
};

function componentRows(day, d) {
  return h('div', { class: 'kv' },
    h('span', {}, `Collaboration (${Math.round(d.wC * 100)}%)`), bar(day.C), h('span', { class: 'px' }, fmt(day.C)),
    h('span', {}, `Attendance (${Math.round(d.wA * 100)}%)`), bar(day.A), h('span', { class: 'px' }, fmt(day.A)),
    h('span', {}, `Delivery (${Math.round(d.wW * 100)}%)`), bar(day.W), h('span', { class: 'px' }, fmt(day.W)));
}

function historyList(steps, changedFrom) {
  return h('ol', { class: 'history' }, steps.map((st) => h('li', { class: changedFrom && changedFrom[st.slotIndex] !== undefined && changedFrom[st.slotIndex] !== game.plan[st.slotIndex] ? 'changed' : '' },
    h('strong', {}, `${st.title}: ${st.label}`),
    h('span', { class: 'muted' }, `Score ${signed(Number(fmt(st.scoreDelta)))} / ${st.time} time, ${st.energy} energy` +
      (st.work ? ` / work +${st.work}` : '') + (st.late ? ` / ${st.late} min late` : '') +
      st.trustDelta.map((d, idx) => (d ? ` / ${castName(idx)} ${signed(d)}` : '')).join('')))));
}

const ENDING_ICON = { 'Lone Wolf': 'user', 'Team Player': 'users', 'Clockwork': 'clock', 'Straight Talker': 'bell', 'Corner-Cutter': 'x' };

function challengeUrl(score) {
  const q = new URLSearchParams({ beat: Math.round(score), level: game.level.number, stage: game.difficulty });
  if (game.named) q.set('by', game.name);
  return `${GAME_URL}?${q}`;
}

function openShare(score, verdict, e) {
  const trust = game.live.state.trust;
  const best = trust.indexOf(Math.max(...trust));
  const fileName = 'dontgetfired-wrapped.png';
  let url, link, file = null;
  const img = h('img', { class: 'wrapped', alt: `${e.archetype}, ${Math.round(score)} out of 100, ${verdict}` });
  const note = h('p', { class: 'muted', role: 'status' });
  const download = h('a', { class: 'pill secondary', download: fileName, title: 'Download image', 'aria-label': 'Download image' }, icon('download'));
  const linkedin = h('a', { class: 'pill share-in', target: '_blank', rel: 'noopener' }, icon('linkedin'), 'LinkedIn');
  const refresh = () => {
    const card = drawCard({ name: game.named ? game.name : 'New hire', level: game.level.number, stage: game.profile.difficulty.label,
      score, verdict, archetype: e.archetype, blurb: BLURB[e.archetype], liked: e.liked, disliked: e.disliked,
      ally: { name: castName(best), trust: trust[best] } });
    url = card.toDataURL('image/png');
    link = challengeUrl(score);
    img.src = url; download.href = url;
    linkedin.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`;
    file = null; // made ahead of the click: the share sheet only opens straight from a tap
    card.toBlob((blob) => { file = new File([blob], fileName, { type: 'image/png' }); });
  };
  const save = () => h('a', { href: url, download: fileName }).click();
  // Phones: hand the image to the system share sheet. Elsewhere: save it and say where to upload it.
  const shareTo = (app) => (event) => {
    if (file && navigator.canShare?.({ files: [file] })) {
      event.preventDefault();
      navigator.share({ files: [file], text: `Can you beat my score? ${link}` }).catch(() => {});
      return;
    }
    save();
    note.textContent = `Image saved. Attach it to your ${app} post.`;
  };
  linkedin.addEventListener('click', shareTo('LinkedIn'));
  const name = h('input', { type: 'text', id: 'share-name', maxlength: '24', autocomplete: 'off', placeholder: 'Your name', value: game.named ? game.name : '',
    onchange: (ev) => {
      const v = ev.target.value.trim();
      game.named = !!v;
      game.name = v || 'Alex';
      try { if (v) localStorage.setItem('dgf-player', JSON.stringify({ name: v, age: game.age })); else localStorage.removeItem('dgf-player'); } catch { /* storage blocked */ }
      refresh(); renderHud();
    } });
  const copy = h('button', { class: 'pill secondary', type: 'button', onclick: async () => {
    try { await navigator.clipboard.writeText(link); note.textContent = 'Challenge link copied. Paste it in your post or a comment.'; }
    catch { note.textContent = link; }
  } }, 'Copy "beat my score" link');
  refresh();
  openModal({ title: 'Your week, wrapped', narrow: true, build(body) {
    body.append(
      h('div', { class: 'field' }, h('label', { for: 'share-name' }, 'Name on your card'), name),
      img,
      h('div', { class: 'share-row' },
        h('button', { class: 'pill share-ig', type: 'button', onclick: shareTo('Instagram') }, icon('instagram'), 'Instagram'),
        linkedin, download),
      h('div', { class: 'share-row' }, copy),
      note);
  } });
}

function endingCard(result) {
  const e = ending(game.profile, game.plan);
  const v = result.trials[0].verdict;
  const tail = v === 'Retained' ? 'They keep you on.' : v === 'Warning' ? 'You get a formal warning.' : 'They let you go.';
  // How often you hit each person's like or dislike.
  const hits = game.level.cast.map(() => ({ like: 0, dislike: 0 }));
  game.plan.forEach((k, i) => { for (const [idx, d] of game.profile.slots[i].choices[k].pref) hits[idx][d > 0 ? 'like' : 'dislike']++; });
  const stat = (ico, n, label, tone) => h('div', { class: `e-stat ${tone}` }, icon(ico), h('strong', {}, String(n)), h('span', {}, label));
  return h('div', { class: `ending ${v}` },
    h('div', { class: 'e-head' },
      h('span', { class: 'e-badge' }, icon(ENDING_ICON[e.archetype])),
      h('div', {},
        h('p', { class: 'eyebrow' }, 'Your ending'),
        h('h3', { class: 'e-title' }, e.archetype),
        h('p', { class: 'e-blurb' }, BLURB[e.archetype], ' ', h('strong', {}, tail))),
      h('button', { class: 'share-btn', type: 'button', title: 'Share your week',
        onclick: () => openShare(result.trials[0].score, v, e) },
        icon('share'), h('span', { class: 'sr' }, 'Share your result'))),
    h('div', { class: 'e-stats' }, stat('heart', e.liked, 'likes matched', 'good'), stat('alert', e.disliked, 'dislikes tripped', 'bad')),
    h('p', { class: 'e-sub' }, 'What they were really like'),
    h('div', { class: 'e-people' }, game.level.cast.map((p, i) => h('div', { class: 'e-person' },
      portrait(game.level.cast, i),
      h('div', { class: 'e-person-body' },
        h('strong', {}, p.name), h('span', { class: 'muted' }, ` ${p.title}`),
        h('div', { class: 'e-row' }, chip(`Likes ${PHRASE.like[game.prefs[i].like]}`, 'good', 'heart'), hits[i].like > 0 && h('span', { class: 'e-hit good' }, `you hit it ${hits[i].like}x`)),
        h('div', { class: 'e-row' }, chip(`Dislikes ${PHRASE.dislike[game.prefs[i].dislike]}`, 'bad', 'alert'), hits[i].dislike > 0 && h('span', { class: 'e-hit bad' }, `you hit it ${hits[i].dislike}x`)))))));
}

function showRecap(dayIndex) {
  play('day');
  game.screen = 'recap';
  const run = game.runId;
  const day = game.live.state.days[dayIndex];
  const last = dayIndex === game.profile.dayCount - 1;
  draw(() => { renderer.setHighlight(null); renderer.sendHome(); });
  say(`Day ${dayIndex + 1} is over.`);
  renderHud(); updateNav();
  const tips = [];
  if (day.A < 70) tips.push('Lateness cost you: every minute late to work counts double.');
  if (day.W < 70) tips.push('Delivery was under target. Bigger tasks need time and energy saved earlier in the day.');
  if (day.C < 55) tips.push('Trust is low. Choices that involve a colleague or your boss raise it, and it carries into tomorrow.');
  if (!tips.length) tips.push('A balanced day. Trust carries over; time, energy and lateness reset tomorrow.');
  setPanel(h('div', { class: 'card' },
    h('p', { class: 'eyebrow' }, `Day ${dayIndex + 1} review`),
    h('div', { class: 'row' }, h('span', { class: 'score-big' }, fmt(day.score)), h('span', { class: 'muted' }, 'out of 100')),
    componentRows(day, game.profile.difficulty),
    h('p', { class: 'muted' }, tips[0]),
    h('details', { class: 'more' },
      h('summary', {}, 'What you chose'),
      historyList(game.live.steps.filter((st) => st.day === dayIndex)),
      pill('See a better week', openCompare, { secondary: true, icon: 'chart' })),
    h('div', { class: 'row end' },
      pill(last ? 'See the final review' : `Start Day ${dayIndex + 2}`, () => { if (run !== game.runId) return; if (last) showResults(); else enterSlot(game.plan.length); }, { icon: 'arrow' }))));
}

function showResults() {
  game.screen = 'results';
  const result = evaluate(game.profile, game.plan);
  const routine = result.trials[0];
  const fired = result.trials.filter((t) => t.verdict === 'Fired').length;
  const index = LEVELS.indexOf(game.level);
  const survived = routine.verdict !== 'Fired';
  if (survived && !progress.cleared[game.level.id]) { progress.cleared[game.level.id] = true; saveProgress(); }
  const nextLevel = LEVELS[index + 1];
  say(`Final review: ${routine.verdict}.`);
  play(routine.verdict === 'Fired' ? 'lose' : 'win');
  renderHud(); updateNav();

  setPanel(
    h('div', { class: 'card' },
      h('p', { class: 'eyebrow' }, `Final review / Level ${game.level.number} / ${game.profile.difficulty.label}`),
      h('h2', {}, `${game.name}: `, verdictTag(routine.verdict)),
      h('p', {}, survived
        ? (nextLevel ? `You kept your job. Level ${nextLevel.number} is open.` : 'You kept your job on the hardest floor.')
        : 'In the Routine trial this week ends with a fictional dismissal. Replay it, or see a better week.'),
      h('div', { class: 'row' }, h('span', { class: 'score-big' }, fmt(routine.score)), h('span', { class: 'muted' }, 'score out of 100')),
      challenge && challenge.level === game.level && h('p', {}, h('strong', {}, Math.round(routine.score) > challenge.score
        ? `You beat ${challenge.by}'s ${challenge.score}!`
        : `${challenge.by} still leads with ${challenge.score}. Play again?`)),
      endingCard(result),
      h('div', { class: 'row end' },
        pill('See a better week', openCompare, { secondary: true, icon: 'chart' }),
        pill('Replay', () => startRun(game.level), { secondary: !!(nextLevel && isUnlocked(index + 1)), icon: 'rotate' }),
        nextLevel && isUnlocked(index + 1) && pill(`Level ${nextLevel.number}`, () => startRun(nextLevel), { icon: 'arrow' }))),
    h('details', { class: 'card more' },
      h('summary', {}, 'Score details'),
      h('div', { class: 'trials' }, result.trials.map((t) => h('div', { class: 'trial' },
        h('h4', {}, t.label), h('span', { class: 'px' }, fmt(t.score)), verdictTag(t.verdict),
        h('span', { class: 'muted' }, `Risk index ${fmt(t.risk)}`)))),
      h('p', {}, h('strong', {}, `${fired} of 3 fictional trials`), ' end in Fired. Combined fitness (mean of the three): ', h('span', { class: 'px' }, fmt(result.fitness)), '.'),
      h('p', { class: 'muted' }, `Avatar age: ${game.age} (0% weight). Scores and the risk index follow this game's made-up rules, not any real workplace.`),
      h('h3', {}, 'Day by day (Routine trial)'),
      h('table', { class: 'plain' },
        h('thead', {}, h('tr', {}, ['Day', 'Collaboration', 'Attendance', 'Delivery', 'Score'].map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, routine.days.map((d, i) => h('tr', {}, h('th', { scope: 'row' }, `Day ${i + 1}`), [d.C, d.A, d.W, d.score].map((v) => h('td', {}, fmt(v))))))),
      h('h3', {}, 'Every decision and what it did'),
      historyList(game.live.steps)));
  if (!reducedMotion) playCutscene(routine.verdict, game.level.cast, () => openShare(routine.score, routine.verdict, ending(game.profile, game.plan)));
}

// ---------- modals: People, SDG 8, leave ----------

function openPeople() {
  if (!game.profile) return;
  const trust = game.live.state.trust;
  openModal({ title: 'People', narrow: true, build(body) {
    body.append(
      h('ul', { class: 'people' }, game.level.cast.map((p, i) => h('li', {},
        portrait(game.level.cast, i),
        h('div', { class: 'card-info' },
          h('div', {}, h('strong', { class: 'card-name' }, p.name), h('span', { class: 'muted' }, ` ${p.title}${p.kind === 'boss' ? ' (boss)' : ''}`)),
          h('p', { class: 'muted' }, p.style),
          h('div', { class: 'traits-row' },
            chip(game.known[i].like ? `Likes ${PHRASE.like[game.known[i].like]}` : 'Likes ?', 'good', 'heart'),
            chip(game.known[i].dislike ? `Dislikes ${PHRASE.dislike[game.known[i].dislike]}` : 'Dislikes ?', 'bad', 'alert')),
          h('div', { class: 'kv', style: 'grid-template-columns:auto 1fr auto' }, h('span', {}, 'Trust'), bar(trust[i], mood(trust[i])), h('span', { class: 'px' }, String(trust[i])))))))
    );
  } });
}

function openSdg() {
  openModal({ title: 'SDG 8: Decent Work', narrow: true, build(body) {
    body.append(h('div', { class: 'sdg' },
      h('img', { class: 'sdg-icon', src: 'assets/sdg8.jpg', alt: 'UN Sustainable Development Goal 8: Decent Work and Economic Growth' }),
      h('div', { class: 'sdg-text' },
        h('p', {}, 'UN Goal 8 is about ', h('mark', {}, 'decent work for all'), '.'),
        h('p', {}, 'Practise three habits that keep you employed: ', h('mark', {}, 'being on time'), ', ', h('mark', {}, 'working well with others'), ' and ', h('mark', {}, 'planning a realistic workload'), '.'),
        h('p', { class: 'muted' }, 'Fictional exercise. No real people or employers.'))));
  } });
}

function leaveToLevels() {
  if (game.screen === 'levels') return;
  if (game.screen === 'results') { showMenu('levels'); return; }
  openModal({ title: 'Leave this week?', narrow: true, build(body, modal) {
    body.append(h('p', {}, 'Your decisions in this run will be lost. Levels you have already survived stay open.'),
      h('div', { class: 'row end' },
        pill('Keep playing', () => modal.close(), { secondary: true, autofocus: true }),
        pill('Leave', () => { modal.close(); showMenu('levels'); })));
  } });
}

// ---------- Compare plans ----------

function cancelSearch() { if (searchToken) searchToken.cancelled = true; searchToken = null; }

function meanComponents(days) {
  const m = { C: 0, A: 0, W: 0 };
  for (const d of days) { m.C += d.C; m.A += d.A; m.W += d.W; }
  for (const k of Object.keys(m)) m[k] /= days.length || 1;
  return m;
}
function spend(profile, plan) {
  let time = 0; let energy = 0; let work = 0;
  plan.forEach((c, i) => { const x = profile.slots[i].choices[c]; time += x.time; energy += x.energy; work += x.work; });
  return { time, energy, work };
}

function openCompare() {
  if (!game.profile || game.live.state.days.length === 0) return;
  const run = game.runId;
  const level = game.level;
  const complete = game.plan.length === game.profile.slots.length;
  const plan = game.plan.slice();
  const prefix = complete ? [] : plan; // the final comparison releases the prefix
  const traits = { ...DEFAULT_TRAITS };
  let seed = game.seed;

  openModal({
    title: 'A better week',
    onClose: cancelSearch,
    build(body) {
      const cards = h('div', { class: 'trials' });
      const cardsNote = h('p', { class: 'muted' });
      const out = h('div', {});
      const plain = h('div', { role: 'status' });
      let chartData = { budget: BUDGET };
      const chart = h('canvas', { class: 'chart', role: 'img', 'aria-label': 'Best score so far against plans evaluated, for ant colony and random search' });
      const chartText = h('p', { class: 'muted', role: 'status' }, 'No search has run yet.');
      const runBtn = pill(`Run ACO and random search (${BUDGET} plans each)`, start, { icon: 'target' });
      const stopBtn = pill('Stop', () => { cancelSearch(); finish('Stopped. Results so far are shown.'); }, { secondary: true });
      stopBtn.hidden = true;
      const seedInput = h('input', { type: 'number', id: 'seed', min: '1', max: '999999', value: String(seed) });

      function whatIf() { return makeProfile(level, game.difficulty, traits, game.prefs); }

      function trialCards(result, state) {
        cards.replaceChildren(...result.trials.map((t) => h('div', { class: 'trial' },
          h('h4', {}, t.label), h('span', { class: 'px' }, fmt(t.score)), verdictTag(t.verdict),
          h('span', { class: 'muted' }, `Risk index ${fmt(t.risk)}`))));
        cardsNote.textContent = state;
      }
      function showMine() {
        const r = evaluate(whatIf(), plan);
        const changed = Object.keys(traits).some((k) => traits[k] !== 0);
        trialCards(r, `Your path so far${complete ? '' : ` (${r.trials[0].days.length} finished day${r.trials[0].days.length === 1 ? '' : 's'})`}. ` +
          (changed ? 'What-if preview with the settings below; your live game keeps its original settings.' : 'Same decisions replayed under each trial.'));
      }

      const slider = (key, label, min, max, unit) => {
        const value = h('span', { class: 'px' }, `${traits[key]}${unit}`);
        return h('div', { class: 'field' }, h('label', { for: `trait-${key}` }, label, ' ', value),
          h('input', { type: 'range', id: `trait-${key}`, min, max, step: '1', value: String(traits[key]),
            oninput: (e) => { traits[key] = Number(e.target.value); value.textContent = `${traits[key]}${unit}`; showMine(); } }));
      };

      function finish(message) {
        runBtn.disabled = false; stopBtn.hidden = true;
        if (message) chartText.textContent = message;
      }

      async function start() {
        cancelSearch();
        const token = { cancelled: false };
        searchToken = token;
        seed = Math.max(1, Math.min(999999, Math.round(Number(seedInput.value)) || game.seed));
        seedInput.value = String(seed);
        game.seed = seed;
        const profile = whatIf(); // snapshot of the settings for this search
        const mine = complete ? evaluate(profile, plan).fitness : null;
        const live = { aco: null, random: null };
        runBtn.disabled = true; stopBtn.hidden = false;
        out.replaceChildren();

        const onProgress = (snap) => {
          if (token.cancelled || run !== game.runId) return;
          live[snap.method] = snap;
          chartData = { aco: live.aco?.bestSoFar, random: live.random?.bestSoFar, player: mine, budget: BUDGET };
          drawChart(chart, chartData);
          const a = live.aco; const r = live.random;
          chartText.textContent = `ACO: ${a ? a.evaluations : 0} of ${BUDGET} plans, best ${a ? fmt(a.best.fitness) : '-'}. ` +
            `Random: ${r ? r.evaluations : 0} of ${BUDGET} plans, best ${r ? fmt(r.best.fitness) : '-'}. ` +
            `${((a ? a.rollouts : 0) + (r ? r.rollouts : 0))} trial rollouts so far.`;
          if (a) trialCards(a.best, `Searching: best ACO plan after ${a.evaluations} of ${BUDGET} evaluated plans.`);
        };
        const [aco, random] = await Promise.all([
          runSearch({ profile, prefix, seed, method: 'aco' }, { token, onProgress }),
          runSearch({ profile, prefix, seed, method: 'random' }, { token, onProgress })
        ]);
        if (token.cancelled || run !== game.runId || searchToken !== token) return; // a newer run or game owns the panel
        searchToken = null;
        finish();
        report(profile, aco, random, mine);
      }

      function report(profile, aco, random, mine) {
        const best = aco.best;
        trialCards(best, `Best ACO plan${complete ? '' : ' (preview: assumes the rest of the week follows the suggestion)'}.`);
        chartData = { aco: aco.bestSoFar, random: random.bestSoFar, player: mine, budget: BUDGET };
        drawChart(chart, chartData);
        const lead = best.fitness - random.best.fitness;
        chartText.textContent = `Finished. ACO best ${fmt(best.fitness)}, random best ${fmt(random.best.fitness)} ` +
          `(${Math.abs(lead) < 0.05 ? 'a tie' : lead > 0 ? `ACO ahead by ${fmt(lead)}` : `random ahead by ${fmt(-lead)}`}), ${BUDGET} plans and ${aco.rollouts} trial rollouts each. ` +
          `Seed ${seed}. Either method can win on a given seed.`;

        const rows = [
          ['Ant colony (ACO)', aco.best.fitness, aco.evaluations],
          ['Random search', random.best.fitness, random.evaluations]
        ];
        if (mine != null) rows.push(['Your plan', mine, 1]);
        const remaining = profile.slots.length - prefix.length;
        if (Math.pow(3, remaining) <= 20000) {
          const all = enumerate(profile, prefix);
          rows.push([`True best (all ${all.count} feasible plans checked)`, all.best.fitness, all.count]);
        }
        const table = h('table', { class: 'plain' },
          h('thead', {}, h('tr', {}, ['Method', complete ? 'Fitness' : 'Preview fitness', 'Plans evaluated'].map((t) => h('th', { scope: 'col' }, t)))),
          h('tbody', {}, rows.map(([name, f, n]) => h('tr', {}, h('th', { scope: 'row' }, name), h('td', { class: 'px' }, fmt(f)), h('td', {}, String(n))))));

        const steps = trace(profile, best.plan).steps;
        const shown = steps.filter((st) => st.slotIndex >= prefix.length);
        const changes = complete ? shown.filter((st) => best.plan[st.slotIndex] !== plan[st.slotIndex]).length : null;
        const suggestion = h('ol', { class: 'history' }, shown.map((st) => {
          const differs = complete && best.plan[st.slotIndex] !== plan[st.slotIndex];
          const yours = complete ? profile.slots[st.slotIndex].slot.choices[plan[st.slotIndex]].label : null;
          return h('li', { class: differs ? 'changed' : '' },
            h('strong', {}, `Day ${st.day + 1}, ${st.title}: ${st.label}`),
            differs ? h('span', {}, chip('Changed', 'warn', 'rotate'), ` You chose: ${yours}`) : complete && h('span', { class: 'muted' }, 'Same as your choice'));
        }));

        const parts = [h('h3', {}, 'Results'), table];
        if (complete) {
          const a = meanComponents(trace(profile, best.plan).summary.days);
          const m = meanComponents(trace(profile, plan).summary.days);
          const sa = spend(profile, best.plan); const sm = spend(profile, plan);
          const d = profile.difficulty;
          parts.push(
            h('h3', {}, `What ACO would change (${changes} of ${shown.length} decisions)`), suggestion,
            h('h3', {}, 'Trade-offs (Routine trial, average per day)'),
            h('table', { class: 'plain' },
              h('thead', {}, h('tr', {}, ['', 'You', 'ACO', 'Change'].map((t) => h('th', { scope: 'col' }, t)))),
              h('tbody', {}, [
                [`Collaboration (${Math.round(d.wC * 100)}%)`, m.C, a.C], [`Attendance (${Math.round(d.wA * 100)}%)`, m.A, a.A], [`Delivery (${Math.round(d.wW * 100)}%)`, m.W, a.W],
                ['Time spent (week)', sm.time, sa.time], ['Energy spent (week)', sm.energy, sa.energy], ['Work credit (week)', sm.work, sa.work]
              ].map(([name, x, y]) => h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, fmt(x)), h('td', {}, fmt(y)), h('td', {}, signed(Number(fmt(y - x)))))))));
        } else {
          parts.push(h('h3', {}, 'Suggested rest of the week (preview)'),
            h('p', { class: 'muted' }, `Your ${prefix.length} decisions so far are locked. Both searches completed the week from there.`), suggestion);
        }
        const others = aco.top.slice(1, 4);
        if (others.length) {
          parts.push(h('h3', {}, 'Other strong plans ACO found'),
            h('ul', {}, others.map((t) => h('li', {}, `Fitness ${fmt(t.fitness)}, differs from the best in ${t.plan.filter((c, i) => c !== best.plan[i]).length} decision(s)`))));
        }
        out.replaceChildren(...parts);

        const tips = steps.filter((st) => st.slotIndex >= prefix.length && (!complete || best.plan[st.slotIndex] !== plan[st.slotIndex]));
        plain.replaceChildren(
          complete
            ? h('p', {}, 'Your week: ', h('strong', {}, fmt(mine)), ' / Best we found: ', h('strong', {}, fmt(best.fitness)), ' (out of 100, averaged over a normal week, commute trouble and a deadline rush).')
            : h('p', {}, 'Here is one good way to finish the week.'),
          tips.length && (!complete || best.fitness > mine)
            ? h('ol', { class: 'history' }, tips.map((st) => h('li', {}, h('strong', {}, `Day ${st.day + 1}, ${st.title}: `), st.label)))
            : h('p', {}, 'Nothing to change. Nice work.'));
      }

      plain.append(h('p', {}, 'Looking for a better week...'));
      body.append(plain, h('details', { class: 'more', ontoggle: () => drawChart(chart, chartData) },
        h('summary', {}, 'How this works: Ant Colony Optimization (technical)'),
        h('p', {}, complete
          ? 'Your finished week, replayed under three trials. Then let two searches look for a better week from the same starting point.'
          : 'Your week so far under three trials. A search can preview how the rest of the week could go, keeping the decisions you have already made.'),
        cards, cardsNote,
        h('h3', {}, 'What-if settings for the starting profile'),
        h('div', { class: 'traits' },
          slider('trustOffset', 'Starting trust', '-10', '10', ''),
          slider('arrivalDelay', 'Daily arrival delay', '0', '15', ' min'),
          slider('targetOffset', 'Extra work target', '0', '2', '')),
        h('h3', {}, 'Ant colony vs random search'),
        h('p', { class: 'muted' }, `Each ant builds a week one decision at a time, guided by pheromone left on choices from earlier good weeks. ${ACO_DEFAULTS.ants} ants x ${ACO_DEFAULTS.iterations} rounds = ${BUDGET} plans; random search gets the same ${BUDGET}. Every plan is scored in all three trials.`),
        h('div', { class: 'row' },
          h('div', { class: 'field', style: 'width:140px' }, h('label', { for: 'seed' }, 'Seed'), seedInput),
          runBtn, stopBtn),
        chart,
        h('div', { class: 'legend', 'aria-hidden': 'true' }, h('span', {}, h('i', {}), 'Ant colony'), h('span', {}, h('i', { class: 'random' }), 'Random'), complete && h('span', {}, h('i', { class: 'you' }), 'Your plan')),
        chartText, out));
      showMine();
      start();
    }
  });
}

// ---------- start ----------

hydrateIcons();
document.getElementById('dock').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-nav]');
  if (!btn || btn.disabled) return;
  ({ levels: leaveToLevels, people: openPeople, sound: toggleSound, help: startTour })[btn.dataset.nav]();
});
// Keyboard shortcuts in a decision: A/B/C or 1/2/3 pick an option (Enter then confirms it).
document.addEventListener('keydown', (e) => {
  if (modalOpen() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  const k = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 }[e.key.toLowerCase()];
  const options = panel.querySelectorAll('.choice');
  if (k === undefined || !options[k] || options[k].disabled) return;
  e.preventDefault();
  options[k].click();
});
// Sound: a click blip on every button, and the Sound button in the dock mutes everything.
function toggleSound() {
  const off = toggleMute();
  const btn = document.getElementById('sound-btn');
  btn.replaceChildren(icon(off ? 'volumeoff' : 'volume'), h('span', {}, off ? 'Muted' : 'Sound'));
}
document.addEventListener('click', (e) => { if (e.target.closest('button:not(:disabled):not(#sound-btn)')) play('click'); });
if (isMuted()) { const b = document.getElementById('sound-btn'); b.replaceChildren(icon('volumeoff'), h('span', {}, 'Muted')); }
// Lets tests and the demo read the state without reaching into the module.
window.dontGetFired = { game, levels: LEVELS };

// The menu appears at once; the office fills in behind it as soon as the 3D view is ready.
showMenu('title');
await initRenderer();
const shown = game.screen === 'levels' ? LEVELS.at(-1) : game.level;
draw(() => { renderer.loadLevel(shown, { name: game.screen === 'levels' ? 'You' : game.name }); renderer.setIdle(true); });
fitWorld();
