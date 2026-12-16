// DontGetFired game flow: level select, name pop-up, decisions, day recap, results and the
// Compare plans panel. All scoring goes through js/sim.js; the 3D office is driven through the
// renderer API in docs/rendering.md and the game keeps working if that view cannot start.

import { LEVELS } from './levels/index.js';
import { DIFFICULTIES, DEFAULT_TRAITS, RETAINED_AT, WARNING_AT, makeProfile, evaluate, trace, feasible, enumerate, rollPrefs, ending, components } from './sim.js';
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
const notes = document.getElementById('notes');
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
// "Unlock all" is a demo aid: the toggle only shows, and only takes effect, with ?debug in the URL.
const DEBUG = new URLSearchParams(location.search).has('debug');
const isUnlocked = (i) => i === 0 || (DEBUG && progress.unlockAll) || !!progress.cleared[LEVELS[i - 1].id];

// ---------- game state ----------

// Until a player names themselves they get a random fictional name, kept for this browser. A static
// page cannot know who the visitor is, and the name must never match a colleague in any office.
const NAMES = ['Adam', 'Sarah', 'Irfan', 'Jia Hui', 'Arjun', 'Alya', 'Ryan', 'Thivya', 'Haikal', 'Chloe',
  'Iman', 'Jason', 'Anis', 'Vikram', 'Yee Ling', 'Zara'];
function defaultName() {
  try { const kept = localStorage.getItem('dgf-default-name'); if (kept) return kept; } catch { /* blocked: pick one per visit */ }
  const taken = new Set(LEVELS.flatMap((l) => l.cast.flatMap((p) => p.name.split(' '))));
  const free = NAMES.filter((n) => !taken.has(n));
  const name = free[Math.floor(Math.random() * free.length)] || 'Adam';
  try { localStorage.setItem('dgf-default-name', name); } catch { /* fine for this visit */ }
  return name;
}
// The player's name and age are asked once, then remembered in this browser.
function savedPlayer() {
  try {
    const p = JSON.parse(localStorage.getItem('dgf-player'));
    if (p && typeof p.name === 'string') return { name: p.name, age: AGES.includes(p.age) ? p.age : AGES[0], named: true };
  } catch { /* corrupt or blocked storage: ask again */ }
  return { name: defaultName(), age: AGES[0], named: false };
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
  setHighlight: noop, showBubble: noop, popText: noop, setInset: noop, onHover: noop, onTap: noop, setIdle: noop,
  setTrust: noop, react: noop, setBusy: noop, resize: noop, dispose: noop };
let renderer = stub;

async function initRenderer() {
  try {
    const mod = await import('./render/index.js');
    const options = {
      canvas: document.getElementById('world-canvas'),
      overlay: document.getElementById('world-overlay'),
      reducedMotion
    };
    // A busy graphics driver can refuse once and accept a moment later.
    for (let attempt = 1; ; attempt++) {
      try { renderer = mod.createRenderer(options); break; } catch (err) {
        if (attempt === 3) throw err;
        await new Promise(resolve => setTimeout(resolve, 600));
      }
    }
    renderer.onHover(showHoverCard);
    renderer.onTap(showHoverCard); // touch screens have no hover
    // The world element slides and resizes between the menu and play layouts; keep the view fitted.
    new ResizeObserver(() => renderer.resize()).observe(worldEl);
    window.addEventListener('resize', () => renderer.resize());
  } catch (err) {
    console.warn('3D view unavailable, continuing without it.', err);
    renderer = stub;
    worldEl.classList.add('no3d'); // still picture of the office instead of a blank screen
    worldStatus.classList.remove('sr'); // the one status message sighted players need to see
    say('The 3D office view could not start on this device. The game still works from the panel.');
  }
}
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
// Wide screens: tallest the bottom box has been in this run, so the office settles once and does not
// jump every time the box swaps a line of dialogue for the options. Reset on a new run and on resize.
// Phones follow the box height instead (too little room to plan for the tallest box).
let boxHeight = 0;
function fitWorld() {
  const narrow = window.matchMedia('(max-width: 860px)').matches;
  const play = document.body.dataset.mode === 'play';
  const dock = document.getElementById('dock');
  let below = 0, top = 0, left = 0;
  dock.style.top = '';
  if (!play) below = narrow ? window.innerHeight * 0.45 : 0;
  else {
    if (narrow) {
      // Phone: the box is as tall as what it shows (the card scrolls past 60% of the screen), and the
      // office sits in the middle of the blue space left above it: lower during the conversation,
      // easing up when the taller options come in.
      below = Math.min(Math.max(panel.offsetHeight, window.innerHeight * 0.15), window.innerHeight * 0.6);
    } else {
      // The box is shorter while lines play; plan for the options from the start.
      boxHeight = Math.max(boxHeight, panel.offsetHeight, window.innerHeight * 0.2);
      below = Math.min(boxHeight, window.innerHeight * 0.6);
    }
    const job = hud.querySelector('.job')?.getBoundingClientRect();
    if (job && narrow) {
      // Phone: the menu buttons sit beside Job security, the notes strip under it, and the office
      // fits between them and the box. An opened strip drops over the office and does not move it.
      dock.style.top = `${Math.round(job.top)}px`;
      top = Math.round(job.bottom + 8);
      if (!notes.hidden) {
        notes.style.top = `${top - 2}px`;
        notes.style.maxHeight = '';
        top += notes.querySelector('.notes-head').offsetHeight + 8;
      }
    } else if (job) {
      // Wide: the office centres in the blue space between the HUD and the box. The notes card sits
      // on the left under Job security, above the box, and does not push the office aside.
      top = Math.round(Math.max(hud.getBoundingClientRect().bottom, dock.getBoundingClientRect().bottom) + 12);
      if (!notes.hidden) {
        const at = Math.round(Math.max(job.bottom, hud.querySelector('.who')?.getBoundingClientRect().bottom || 0) + 18);
        notes.style.top = `${at}px`;
        notes.style.maxHeight = `${Math.max(120, window.innerHeight - at - below - 16)}px`;
      }
    }
  }
  document.documentElement.style.setProperty('--box', `${Math.round(below)}px`);
  draw(() => renderer.setInset(0, Math.round(below), top, left));
}
window.addEventListener('resize', () => { boxHeight = 0; if (document.body.dataset.mode === 'play') fitWorld(); });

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
  notes.hidden = true; // only a decision or an outcome has notes; they set them after this
  panel.replaceChildren(...nodes.flat().filter(Boolean));
  panel.scrollTop = 0;
  if (!modalOpen()) panel.focus({ preventScroll: true });
}
// Everything about a decision that is not the conversation or the options: where you are, the tip,
// who is here, what is coming up, and after a pick what it changed. A card on the left on wide
// screens; on phones a one-line strip under the HUD (the summary) that opens on tap.
function setNotes(summary, body, { tone = '', open = false } = {}) {
  const sum = h('span', { class: 'notes-sum' }, summary);
  const inner = h('div', { class: 'notes-body', id: 'notes-body' }, body.flat().filter(Boolean));
  const head = h('button', { class: 'notes-head', type: 'button', 'aria-expanded': String(open), 'aria-controls': 'notes-body',
    onclick: () => { const on = head.getAttribute('aria-expanded') !== 'true'; head.setAttribute('aria-expanded', String(on)); notes.classList.toggle('open', on); } },
  sum, icon('chevron', 's16'));
  notes.className = `notes ${tone} ${open ? 'open' : ''}`;
  notes.replaceChildren(head, inner);
  notes.hidden = false;
  notes.scrollTop = 0;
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

// Where the week stands if it ended now: finished days plus the day in progress.
function standing() {
  const s = game.live.state;
  const scores = s.days.map((d) => d.score);
  if (!game.holdDay && s.days.length < game.profile.dayCount) scores.push(components(game.profile, s).score);
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}
const zone = (score) => (score >= RETAINED_AT ? ['good', 'Safe'] : score >= WARNING_AT ? ['warn', 'On warning'] : ['bad', 'Getting fired']);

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
  const used = (kind) => today.reduce((sum, st) => sum + st[kind], 0);
  const left = (kind) => (closed ? b[kind] - used(kind) : s[kind]);
  const work = closed ? used('work') : s.work;
  const score = standing();
  const [tone, word] = zone(score);
  hud.hidden = false;
  hud.replaceChildren(
    h('div', { class: 'plate who' },
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, game.name.charAt(0).toUpperCase()),
      h('div', {}, h('div', { class: 'hud-name' }, game.name), h('div', { class: 'hud-role px' }, `${game.profile.difficulty.label} / LV ${game.level.number}`))),
    h('div', { class: 'res day', role: 'img', title: 'Day', 'aria-label': `Day ${day} of ${game.profile.dayCount}, ${inDay} of ${perDay} decisions made today` },
      h('span', { class: 'res-ico' }, icon('calendar')),
      h('strong', {}, `${day}/${game.profile.dayCount}`),
      h('span', { class: 'pips slots', 'aria-hidden': 'true' }, Array.from({ length: perDay }, (_, i) => h('i', { class: i < inDay ? 'on' : i === inDay ? 'now' : '' })))),
    h('div', { class: 'meters' },
      resource('time', 'clock', 'Time', left('time'), b.time, cost.time),
      resource('energy', 'zap', 'Energy', left('energy'), b.energy, cost.energy),
      // Work past the target earns nothing, so the counter stops at the target and shows a tick.
      h('div', { class: `res work ${work >= s.target ? 'met' : ''}`, role: 'img', title: 'Work done today',
        'aria-label': `Work done today: ${Math.min(work, s.target)} of ${s.target}${work >= s.target ? ', target met' : ''}` },
        h('span', { class: 'res-ico' }, icon(work >= s.target ? 'check' : 'briefcase')),
        h('strong', {}, `${Math.min(work, s.target)}/${s.target}`),
        h('span', { class: 'res-bar' }, h('i', { style: `width:${Math.min(100, (100 * work) / s.target)}%` })))),
    // The one number that decides the ending, with the two lines that matter.
    h('div', { class: `job ${tone}`, role: 'img', 'aria-label': `Job security ${fmt(score)} out of 100: ${word}. Below ${WARNING_AT} you are fired, ${RETAINED_AT} or more is safe.` },
      h('span', { class: 'job-label' }, 'Job security'),
      h('span', { class: 'job-bar' },
        h('i', { style: `width:${Math.max(0, Math.min(100, score))}%` }),
        h('b', { style: `left:${WARNING_AT}%`, title: `Fired below ${WARNING_AT}` }),
        h('b', { style: `left:${RETAINED_AT}%`, title: `Safe from ${RETAINED_AT}` })),
      h('strong', {}, String(Math.round(score))),
      h('span', { class: 'job-word' }, word))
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
    const returning = game.named || Object.keys(progress.cleared).length > 0;
    card = h('div', { class: 'menu-card hero' },
      h('h1', { class: 'logo' }, 'Dont', h('br'), 'Get', h('br'), 'Fired'),
      h('p', { class: 'tagline' }, challenge ? `${challenge.by} scored ${challenge.score}. Can you beat it?` : 'Survive three days at a new job. Spend your time and energy well, keep people on your side, and do not get fired. Then let our computer ants show you a better week.'),
      h('div', { class: 'menu-actions' },
        challenge ? pill('Accept the challenge', quickPlay, { big: true, icon: 'arrow' })
        : returning
          ? pill('Play', () => toStep('levels'), { big: true, icon: 'arrow' })
          // A new player goes straight into the first office as an Intern, in one click.
          : pill('Start', () => { game.difficulty = 'intern'; startRun(LEVELS[0]); }, { big: true, icon: 'arrow' }),
        // Anyone can still pick: the stage, then the office; or a name.
        h('div', { class: 'menu-more' },
          pill(returning ? 'Change career stage' : 'Choose office and stage', () => toStep('stage'), { secondary: true }),
          pill(`Your name: ${game.name}`, () => askName(() => showMenu('title')), { secondary: true, icon: 'user' }))),
      h('p', { class: 'fine' }, 'Supports UN SDG 8, decent work: practise punctuality, teamwork and workload planning. Everything here is fictional. ',
        h('button', { class: 'link', type: 'button', onclick: openSdg }, 'About SDG 8')));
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
    const play = pill('Play', () => startRun(LEVELS[menuLevel]), { big: true, icon: 'arrow' });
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
        pill(`Playing as ${game.name}: change`, () => askName(() => showMenu('levels')), { secondary: true }),
        DEBUG && h('label', { class: 'check' },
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

function savePlayer(rawName, age) {
  game.name = String(rawName).trim().slice(0, 32) || defaultName();
  game.age = age || AGES[0];
  game.named = true;
  try { localStorage.setItem('dgf-player', JSON.stringify({ name: game.name, age: game.age })); } catch { /* storage blocked: still fine for this session */ }
}

// Optional: the game is playable under the random default name without ever opening this.
function askName(done) {
  openModal({
    title: 'Name your character', narrow: true,
    build(body, modal) {
      const input = h('input', { type: 'text', id: 'char-name', maxlength: '32', autocomplete: 'off', autofocus: true, placeholder: defaultName(), value: game.named ? game.name : '' });
      const age = h('select', { id: 'char-age' }, AGES.map((a) => h('option', { value: a }, a)));
      age.value = game.age;
      body.append(h('form', { onsubmit: (e) => { e.preventDefault(); savePlayer(input.value, age.value); modal.close('saved'); done(); } },
        h('div', { class: 'field' }, h('label', { for: 'char-name' }, 'Character name'), input),
        h('div', { class: 'field', style: 'margin-top:12px' }, h('label', { for: 'char-age' }, 'Fictional avatar age (optional)'), age),
        h('p', { class: 'muted', style: 'margin-top:12px' }, 'Name and age are only labels. They have 0% weight in the review.'),
        h('div', { class: 'row end', style: 'margin-top:16px' }, h('button', { class: 'pill', type: 'submit' }, 'Save'))));
    }
  });
}

// ---------- a run ----------

// keepPeople: a replay of the same office keeps everyone's hidden preferences and what you learned.
function startRun(level, { keepPeople = false } = {}) {
  cancelSearch();
  game.runId++;
  if (!(keepPeople && game.level === level && game.prefs)) {
    game.prefs = rollPrefs(level, makeRng((Math.random() * 2 ** 32) >>> 0)); // new personalities
    // First impression: one true thing about each boss is known from the start.
    game.known = level.cast.map((p, i) => {
      if (p.kind !== 'boss') return {};
      const kind = Math.random() < 0.5 ? 'like' : 'dislike';
      return { [kind]: game.prefs[i][kind] };
    });
  }
  game.level = level;
  game.profile = makeProfile(level, game.difficulty, undefined, game.prefs); // live settings are frozen here
  game.plan = [];
  game.live = trace(game.profile, game.plan);
  game.seed = 1000 + level.number;
  game.screen = 'play';
  game.coach = !localStorage.getItem('dgf-tour'); // first run ever: short hints on the first decisions
  boxHeight = 0;
  setMode('play'); // the office slides aside and the decision box comes in
  draw(() => { renderer.loadLevel(level, { name: game.name }); renderer.setIdle(true); });
  renderHud(); updateNav();
  enterSlot(0);
  if (!keepPeople) openPeople(true); // meet the office before the first decision
}

// The decision shows at once; the walk to the room plays behind it and never blocks the game.
function enterSlot(i) {
  const slot = game.profile.slots[i].slot;
  const people = slot.with || [];
  game.screen = 'play';
  game.holdDay = false; // a new day refills only now
  draw(() => renderer.setHighlight(slot.room));
  draw(() => renderer.setBusy(people));
  draw(() => {
    const walk = slot.type === 'meeting' ? renderer.gather(['player', ...people], slot.room) : renderer.moveActor('player', slot.room);
    Promise.resolve(walk).catch(noop);
  });
  showDecision(i);
}

// Trust tags over the people in the current decision (none between decisions).
function tagTrust(ids) {
  const trust = game.live.state.trust;
  draw(() => game.level.cast.forEach((p, i) => renderer.setTrust(p.id, ids.includes(p.id) ? trust[i] : null)));
}

const STYLE_UI = {
  prompt: ['check', 'On time'], upfront: ['bell', 'Heads-up'], late: ['alert', 'Late'],
  solo: ['user', 'Solo'], team: ['users', 'Team up'], skip: ['x', 'Skip']
};
const mood = (t) => (t >= 65 ? 'good' : t < 40 ? 'bad' : 'warn');

// Who is in the room: face, live trust, and anything you have learned about them.
function peopleStrip(ids) {
  const trust = game.live.state.trust;
  const cast = ids.map((id) => game.level.cast.findIndex((p) => p.id === id)).filter((i) => i >= 0);
  if (!cast.length) return null;
  return h('div', { class: 'crew' }, cast.map((i) => {
    const p = game.level.cast[i], kn = game.known[i];
    return h('div', { class: `mate ${mood(trust[i])}` },
      portrait(game.level.cast, i),
      h('div', { class: 'mate-body' },
        h('div', { class: 'mate-name' }, h('strong', {}, p.name), p.kind === 'boss' && h('span', { class: 'muted' }, ' boss')),
        h('div', { class: 'mate-trust', role: 'img', 'aria-label': `Trust ${trust[i]} out of 100` }, bar(trust[i], mood(trust[i])), h('span', {}, String(trust[i]))),
        (kn.like || kn.dislike) && h('div', { class: 'traits-row' },
          kn.like && chip(PHRASE.like[kn.like], 'good', 'heart'),
          kn.dislike && chip(PHRASE.dislike[kn.dislike], 'bad', 'alert'))));
  }));
}

// What the rest of today will ask for, so this choice can be weighed against it.
function comingUp(i) {
  const entry = game.profile.slots[i];
  const next = game.profile.slots.slice(i + 1).find((e) => e.day === entry.day);
  if (!next) return [icon('calendar', 's16'), h('span', {}, 'Last decision today')];
  const most = (kind) => Math.max(...next.choices.map((c) => c[kind]));
  return [icon('calendar', 's16'), h('span', {}, `Next: ${next.slot.title}`),
    h('span', { class: 'ahead-cost', title: 'The most it can cost' }, icon('clock', 's16'), String(most('time')), icon('zap', 's16'), String(most('energy')))];
}

// ---------- dialogue ----------

// One conversation at a time: the lines before a choice, or the reply after it.
let talk = null;
const heard = new Set(); // scenes already played this visit: a replay shows them finished
const clip = (text) => {
  let out = '';
  for (const w of text.split(' ')) { if ((out + ' ' + w).length > 36) return `${out}...`; out = out ? `${out} ${w}` : w; }
  return out;
};

function speakerOf(who) {
  if (who === 'narrator') return { narrator: true };
  if (who === 'you') return { id: 'player', name: game.name, role: 'You', face: h('span', { class: 'avatar', 'aria-hidden': 'true' }, game.name.charAt(0).toUpperCase()) };
  const i = game.level.cast.findIndex((p) => p.id === who);
  if (i < 0) return { narrator: true };
  const p = game.level.cast[i];
  return { id: p.id, name: p.name, role: p.title, face: portrait(game.level.cast, i) };
}

// Plays lines one at a time in a dialogue box: tap, Space or Enter for the next line, Skip for the end.
// `done` runs once, when the last line has finished. Returns the box to put in the card.
function playLines(lines, done, { instant = false } = {}) {
  const run = game.runId;
  const head = h('div', { class: 'talk-head' });
  const text = h('p', { class: 'talk-text' });
  const more = h('span', { class: 'talk-more', 'aria-hidden': 'true' }, 'Tap to continue', icon('arrow', 's16'));
  const skip = h('button', { class: 'link talk-skip', type: 'button', onclick: (e) => { e.stopPropagation(); finish(); } }, 'Skip');
  const box = h('div', { class: 'talk', tabindex: '0', role: 'group', 'aria-label': 'Conversation', onclick: () => advance() },
    head, text, h('div', { class: 'talk-foot' }, skip, more));
  let n = -1, timer = null, full = '', over = false;

  function show(i, whole) {
    n = i;
    const l = lines[i], sp = speakerOf(l.who);
    full = l.text;
    box.classList.toggle('narrator', !!sp.narrator);
    head.replaceChildren(...(sp.narrator ? [] : [sp.face, h('div', {}, h('strong', {}, sp.name), h('span', { class: 'muted' }, sp.role))]));
    say(sp.narrator ? l.text : `${sp.name}: ${l.text}`);
    if (sp.id) draw(() => renderer.showBubble(sp.id, clip(l.text), 2600));
    clearInterval(timer); timer = null;
    if (whole || reducedMotion) { text.textContent = full; settle(); return; }
    let c = 0;
    text.textContent = '';
    timer = setInterval(() => {
      if (run !== game.runId || !box.isConnected) { clearInterval(timer); return; }
      c += 2;
      text.textContent = full.slice(0, c);
      if (c >= full.length) { clearInterval(timer); timer = null; settle(); }
    }, 22);
  }
  // A line has finished typing: the last one ends the conversation.
  function settle() { if (n === lines.length - 1) end(); }
  function advance() {
    if (over) return;
    if (timer) { clearInterval(timer); timer = null; text.textContent = full; settle(); return; }
    if (n < lines.length - 1) show(n + 1);
  }
  function finish() { if (!over) show(lines.length - 1, true); }
  function end() {
    if (over) return;
    over = true;
    if (talk && talk.box === box) talk = null;
    box.classList.add('over');
    more.hidden = true; skip.hidden = true;
    done();
  }
  talk = { box, advance };
  show(instant ? lines.length - 1 : 0, instant);
  return box;
}

const COACH = [
  `Pick one. Keep Job security above ${WARNING_AT} for 3 days.`,
  'Trust carries over. Time and energy refill daily.'
];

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
    const free = c.time === 0 && c.energy === 0;
    // What it gives: the authored effects only. Hidden likes and dislikes stay hidden.
    const gains = [
      c.work > 0 && h('span', { class: 'gain good' }, icon('briefcase', 's16'), `Work +${c.work}`),
      ...Object.entries(c.trust || {}).map(([id, d]) => h('span', { class: `gain ${d > 0 ? 'good' : 'bad'}` },
        icon(d > 0 ? 'up' : 'down', 's16'), `${game.level.cast.find((p) => p.id === id).name} ${signed(d)}`)),
      slot.type !== 'task' && c.late > 0 && h('span', { class: 'gain bad' }, icon('alert', 's16'), `${c.late} min late`)
    ];
    return h('button', { class: `choice style-${entry.choices[k].style}`, type: 'button', disabled: !ok[k],
      onclick: () => commit(i, k), onmouseenter: preview(true), onfocus: (e) => { if (e.target.matches(':focus-visible')) preview(true)(); }, onmouseleave: preview(false), onblur: preview(false) },
      h('span', { class: 'key px', 'aria-hidden': 'true' }, 'ABC'[k]),
      h('span', { class: 'choice-label' }, c.label),
      h('span', { class: 'cost' },
        h('span', { class: 'style-tag', role: 'img', title: word, 'aria-label': word }, icon(ico, 's16')),
        free ? h('span', { class: 'cost-i' }, 'Free')
          : [c.time > 0 && h('span', { class: 'cost-i time', role: 'img', 'aria-label': `Costs ${c.time} time` }, icon('clock', 's16'), `-${c.time}`),
            c.energy > 0 && h('span', { class: 'cost-i energy', role: 'img', 'aria-label': `Costs ${c.energy} energy` }, icon('zap', 's16'), `-${c.energy}`)],
        h('span', { class: 'gains' }, gains),
        why && h('span', { class: 'late' }, icon('lock', 's16'), why)));
  });

  // The run opens with what you already know about the bosses, even if none of them is in the room.
  const clues = i === 0 && game.level.cast.map((p, n) => {
    const { like, dislike } = game.known[n];
    if (!like && !dislike) return null;
    return h('div', { class: 'clue' }, h('strong', {}, p.name),
      like ? chip(PHRASE.like[like], 'good', 'heart') : chip(PHRASE.dislike[dislike], 'bad', 'alert'));
  }).filter(Boolean);
  const hint = game.coach && COACH[i];
  if (game.coach && i >= COACH.length - 1) { game.coach = i === COACH.length - 1; try { localStorage.setItem('dgf-tour', '1'); } catch { /* hints repeat next visit */ } }
  // The box holds the conversation, then the options. Everything else goes in the notes.
  const rest = h('div', { class: 'after-talk', hidden: true },
    h('div', { class: 'choices', role: 'group', 'aria-label': 'Your options' }, buttons));
  const where = `Day ${entry.day + 1} / ${ROOM_NAMES[slot.room] || slot.room}`;
  const present = (slot.with || []).length;
  const key = `${game.level.id}/${slot.id}`;
  const scene = slot.scene && slot.scene.length ? slot.scene : [{ who: 'narrator', text: slot.situation }];
  let box = null;
  const reveal = () => {
    heard.add(key);
    rest.hidden = false;
    // Phone: the tips drop over the office while lines play, then fold away to make room for the options.
    if (window.matchMedia('(max-width: 860px)').matches && notes.classList.contains('open')) notes.querySelector('.notes-head')?.click();
    // Focus stays on the conversation: a player tapping Space through the lines must not pick option A by accident.
    renderHud(); // that automatic focus must not show a cost before the player has pointed at anything
    fitWorld();
  };
  box = playLines(scene, reveal, { instant: heard.has(key) });
  setPanel(h('div', { class: 'card talk-card' }, box, rest));
  // On a phone the strip opens by itself while the tips show, so a new player reads them.
  setNotes([h('strong', {}, slot.title), h('span', { class: 'muted' }, ` · ${where}`), present > 0 && h('span', { class: 'notes-count' }, icon('users', 's16'), String(present))], [
    h('p', { class: 'eyebrow' }, where),
    h('h2', {}, slot.title),
    hint && h('p', { class: 'coach' }, icon('help', 's16'), hint),
    clues || null,
    peopleStrip(slot.with || []),
    h('p', { class: 'ahead' }, comingUp(i))
  ], { open: !!hint && (rest.hidden || !window.matchMedia('(max-width: 860px)').matches) });
  if (rest.hidden) box.focus({ preventScroll: true }); else buttons.find((b) => !b.disabled)?.focus({ preventScroll: true });
  renderHud();
  tagTrust(slot.with || []);
  fitWorld();
}

function commit(i, k) {
  if (k < 0 || game.plan.length !== i) return; // a choice can only be committed once
  const run = game.runId;
  const slot = game.profile.slots[i].slot;
  const choice = slot.choices[k];
  const before = game.live.state.trust.slice();
  game.plan.push(k);
  game.live = trace(game.profile, game.plan);
  const step = game.live.steps[i];
  const after = game.live.state.trust;
  game.holdDay = step.dayClosed;
  renderHud({ time: step.time, energy: step.energy }); updateNav(); // show what that choice took
  say(choice.outcome);

  const ch = entryChoice(i, k);
  const reactions = [];
  const afterTalk = []; // office reactions wait until the reply has been said
  for (const [idx, d] of ch.pref) {
    const kind = d > 0 ? 'like' : 'dislike';
    const first = !game.known[idx][kind];
    game.known[idx][kind] = ch.style;
    reactions.push(h('p', { class: `react ${d > 0 ? 'good' : 'bad'}` }, icon(d > 0 ? 'heart' : 'alert', 's16'),
      `${castName(idx)} ${d > 0 ? 'liked' : 'disliked'} that (${signed(d)} trust).`, first ? ` Now you know: ${d > 0 ? 'likes' : 'dislikes'} ${PHRASE[kind][ch.style]}.` : ''));
    afterTalk.push(() => { draw(() => renderer.showBubble(game.level.cast[idx].id, d > 0 ? 'Nice!' : 'Hmm...', 2200)); play(d > 0 ? 'like' : 'dislike'); });
  }
  // Exactly what changed, with before and after, instead of a grade.
  const effects = [];
  const brief = []; // the one-line version for the phone strip
  let net = 0;
  step.trustDelta.forEach((d, idx) => {
    if (d === 0) return;
    net += d;
    effects.push(h('li', { class: d > 0 ? 'good' : 'bad' }, icon(d > 0 ? 'up' : 'down', 's16'),
      h('span', {}, `${castName(idx)}'s trust`), h('strong', {}, `${before[idx]} to ${after[idx]}`)));
    brief.push(`${castName(idx)} ${before[idx]}→${after[idx]}`);
    const id = game.level.cast[idx].id;
    draw(() => { renderer.popText(id, signed(d), d > 0 ? 'good' : 'bad'); renderer.react(id, d > 0 ? 'good' : 'bad'); });
  });
  if (ch.work > 0) {
    const target = game.live.state.target;
    const today = game.live.steps.filter((st) => st.day === step.day).reduce((sum, st) => sum + st.work, 0);
    const over = Math.min(ch.work, Math.max(0, today - target));
    effects.push(h('li', { class: 'good' }, icon('briefcase', 's16'),
      h('span', {}, today >= target ? "Work done: today's target met" : 'Work done'), h('strong', {}, `${Math.min(today, target)}/${target}`)));
    brief.push(`Work ${Math.min(today, target)}/${target}`);
    if (over > 0) effects.push(h('li', {}, icon('alert', 's16'), h('span', {}, `${over} more than the target needs: extra work does not raise your score`), h('strong', {}, '')));
    draw(() => renderer.popText('player', `WORK +${ch.work}`, 'good'));
  }
  if (step.late > 0) {
    effects.push(h('li', { class: 'bad' }, icon('clock', 's16'), h('span', {}, 'Arrived'), h('strong', {}, `${step.late} min late`)));
    brief.push(`${step.late} min late`);
    draw(() => renderer.popText('player', `${step.late}m LATE`, 'bad'));
  } else if (slot.type !== 'task') effects.push(h('li', { class: 'good' }, icon('clock', 's16'), h('span', {}, 'Arrived'), h('strong', {}, 'on time')));
  if (!effects.length) effects.push(h('li', {}, icon('x', 's16'), h('span', {}, 'Nothing changed'), h('strong', {}, '')));
  tagTrust((slot.with || []).concat(game.level.cast.filter((_, idx) => step.trustDelta[idx] !== 0).map((p) => p.id)));

  // What this leaves for the rest of today.
  let leaves = null;
  if (!step.dayClosed) {
    const s = game.live.state;
    const nextEntry = game.profile.slots[i + 1];
    const okNext = feasible(game.profile, s, i + 1);
    const locked = nextEntry.slot.choices.filter((_, n) => !okNext[n]).map((c) => c.label);
    leaves = h('p', { class: 'leaves' }, `Left today: ${s.time} time, ${s.energy} energy.`,
      locked.length ? ` Next up, ${nextEntry.slot.title}: you can no longer afford "${locked.join('" or "')}".` : '');
  }

  const upbeat = net >= 0 && step.late === 0;
  worldEl.classList.remove('fx-good', 'fx-bad');
  void worldEl.offsetWidth; // restart the animation
  worldEl.classList.add(upbeat ? 'fx-good' : 'fx-bad');
  play(upbeat ? 'good' : 'bad');
  const next = () => { if (run !== game.runId) return; if (step.dayClosed) showRecap(step.day); else enterSlot(i + 1); };
  // The box: what is said back, then Next. What it changed goes in the notes.
  const nextBtn = pill(step.dayClosed ? 'Day review' : 'Next', next, { icon: 'arrow' });
  const rest = h('div', { class: 'after-talk', hidden: true }, h('div', { class: 'row end' }, nextBtn));
  // The written reply assumes the usual reaction. Someone whose hidden dislike was just hit
  // answers coldly instead, so the words never contradict the trust they took away.
  const cold = new Set(ch.pref.filter(([, d]) => d < 0).map(([idx]) => game.level.cast[idx].id));
  const said = new Set();
  const written = choice.reply && choice.reply.length ? choice.reply : [{ who: 'narrator', text: choice.outcome }];
  const reply = written.flatMap((l) => {
    if (!cold.has(l.who)) return [l];
    if (said.has(l.who)) return [];
    said.add(l.who);
    return [{ who: l.who, text: COLD[ch.style] }];
  });
  const box = playLines(reply, () => {
    rest.hidden = false;
    afterTalk.forEach((fn) => fn());
    nextBtn.focus({ preventScroll: true });
    fitWorld();
  });
  setPanel(h('div', { class: 'card talk-card outcome' }, box, rest));
  const liked = ch.pref.some(([, d]) => d > 0), disliked = ch.pref.some(([, d]) => d < 0);
  setNotes([(disliked || liked) && icon(disliked ? 'alert' : 'heart', 's16'), h('span', {}, brief.length ? brief.join(' · ') : 'Nothing changed')], [
    h('p', { class: 'eyebrow' }, `Day ${step.day + 1} / ${slot.title}`),
    h('h2', {}, choice.label),
    h('ul', { class: 'effects' }, effects),
    step.ruleFired && h('p', {}, chip('Trust rule', 'warn', 'alert'), ' ', choice.rule.note),
    reactions,
    leaves
  ], { tone: upbeat && !disliked ? 'good' : 'bad' });
  if (rest.hidden) box.focus({ preventScroll: true }); else nextBtn.focus({ preventScroll: true });
  fitWorld();
}

const COLD = {
  upfront: 'Noted. Better if you just came on time lah.',
  team: 'Okay... I thought you could handle that one yourself.',
  solo: 'Done already? Could have asked us, you know.',
  late: 'You are late. This one I don\'t close one eye.',
  skip: 'So not done yet? I expected better.',
  prompt: 'Noted.'
};
const entryChoice = (i, k) => game.profile.slots[i].choices[k];
const PHRASE = {
  like: { prompt: 'people who come on time', upfront: 'being told early', solo: 'people who settle it themselves', team: 'teamwork' },
  dislike: { late: 'late people', skip: 'work left undone', solo: 'people who do it all alone', upfront: 'excuses sent early', team: 'being asked to help' }
};
const BLURB = {
  'Lone Wolf': 'Everything also you do yourself.',
  'Team Player': 'You got people in and shared the work.',
  'Clockwork': 'On time and ready, every single day.',
  'Straight Talker': 'Got problem, you told people early.',
  'Corner-Cutter': 'Skip here, late there. Aiyo.'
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
  const download = h('a', { class: 'pill secondary', download: fileName, title: 'Download image' }, icon('download'), 'Save image');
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
      game.name = v || 'Adam';
      try { if (v) localStorage.setItem('dgf-player', JSON.stringify({ name: v, age: game.age })); else localStorage.removeItem('dgf-player'); } catch { /* storage blocked */ }
      refresh(); renderHud();
    } });
  const copy = h('button', { class: 'pill secondary', type: 'button', onclick: async () => {
    try { await navigator.clipboard.writeText(link); note.textContent = 'Challenge link copied. Paste it in your post or a comment.'; }
    catch { note.textContent = link; }
  } }, 'Copy link');
  copy.title = 'Copy "beat my score" link';
  refresh();
  openModal({ title: 'Your week, wrapped', narrow: true, build(body) {
    body.append(h('div', { class: 'share-box' },
      h('div', { class: 'field' }, h('label', { for: 'share-name' }, 'Name on your card'), name),
      img,
      h('div', { class: 'share-actions' },
        h('button', { class: 'pill share-ig', type: 'button', onclick: shareTo('Instagram') }, icon('instagram'), 'Instagram'),
        linkedin, download, copy),
      note));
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
    h('details', { class: 'more' }, h('summary', {}, 'What they were really like'),
    h('div', { class: 'e-people' }, game.level.cast.map((p, i) => h('div', { class: 'e-person' },
      portrait(game.level.cast, i),
      h('div', { class: 'e-person-body' },
        h('strong', {}, p.name), h('span', { class: 'muted' }, ` ${p.title}`),
        h('div', { class: 'e-row' }, chip(`Likes ${PHRASE.like[game.prefs[i].like]}`, 'good', 'heart'), hits[i].like > 0 && h('span', { class: 'e-hit good' }, `you hit it ${hits[i].like}x`)),
        h('div', { class: 'e-row' }, chip(`Dislikes ${PHRASE.dislike[game.prefs[i].dislike]}`, 'bad', 'alert'), hits[i].dislike > 0 && h('span', { class: 'e-hit bad' }, `you hit it ${hits[i].dislike}x`))))))));
}

function showRecap(dayIndex) {
  play('day');
  game.screen = 'recap';
  const run = game.runId;
  const day = game.live.state.days[dayIndex];
  const last = dayIndex === game.profile.dayCount - 1;
  draw(() => { renderer.setHighlight(null); renderer.setBusy([]); renderer.sendHome(); });
  tagTrust([]);
  say(`Day ${dayIndex + 1} is over.`);
  const week = standing();
  const [tone, word] = zone(week);
  renderHud(); updateNav();
  const tips = [];
  if (day.A < 70) tips.push('Lateness cost you: every minute late to work counts double.');
  if (day.W < 70) tips.push('Not enough work done. Save some time and energy for the big jobs.');
  if (day.C < 55) tips.push('Trust is low. Choices that involve a colleague or your boss raise it, and it carries into tomorrow.');
  if (!tips.length) tips.push('Nice balanced day. Trust carries over; time and energy refill tomorrow.');
  setPanel(h('div', { class: 'card' },
    h('p', { class: 'eyebrow' }, `Day ${dayIndex + 1} review`),
    h('div', { class: 'row' }, h('span', { class: 'score-big' }, fmt(day.score)), h('span', { class: 'muted' }, 'today, out of 100')),
    componentRows(day, game.profile.difficulty),
    h('p', { class: `week ${tone}` }, h('strong', {}, `Week so far: ${fmt(week)}. ${word}.`),
      last ? '' : ` Finish the week at ${WARNING_AT} or more to keep the job, ${RETAINED_AT} or more to be safe.`),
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

  draw(() => renderer.setBusy([]));
  tagTrust([]);
  const canNext = nextLevel && isUnlocked(index + 1);
  setPanel(
    h('div', { class: 'card' },
      h('p', { class: 'eyebrow' }, `Final review / Level ${game.level.number} / ${game.profile.difficulty.label}`),
      h('h2', {}, `${game.name}: `, verdictTag(routine.verdict)),
      h('p', {}, routine.verdict === 'Retained' ? 'You kept your job.' : survived ? 'You kept your job, on a formal warning.' : 'You were let go.',
        survived ? (nextLevel ? ` Level ${nextLevel.number} is open.` : ' That was the hardest floor.') : ' Replay with the same people and use what you learned about them.'),
      h('div', { class: 'row' }, h('span', { class: 'score-big' }, fmt(routine.score)), h('span', { class: 'muted' }, `out of 100. Fired below ${WARNING_AT}, safe from ${RETAINED_AT}.`)),
      challenge && challenge.level === game.level && h('p', {}, h('strong', {}, Math.round(routine.score) > challenge.score
        ? `You beat ${challenge.by}'s ${challenge.score}!`
        : `${challenge.by} still leads with ${challenge.score}. Play again?`)),
      h('div', { class: 'row end' },
        pill('Replay, same people', () => startRun(game.level, { keepPeople: true }), { secondary: !!canNext, icon: 'rotate' }),
        canNext && pill(`Level ${nextLevel.number}`, () => startRun(nextLevel), { icon: 'arrow' })),
      endingCard(result),
      h('p', { class: 'muted' }, 'Could you have done better? An Ant Colony Optimization search replays your week 600 times, against random search, and shows what it would change.'),
      h('div', { class: 'row' },
        pill('See a better week', openCompare, { icon: 'chart' }),
        !game.named && pill('Name your character', () => askName(showResults), { secondary: true, icon: 'user' }),
        survived && game.difficulty !== 'experienced' && pill('Try a harder stage', () => showMenu('stage'), { secondary: true, icon: 'star' }))),
    h('details', { class: 'card more' },
      h('summary', {}, 'Score details'),
      h('div', { class: 'trials' }, result.trials.map((t) => h('div', { class: 'trial' },
        h('h4', {}, t.label), h('span', { class: 'px' }, fmt(t.score)), verdictTag(t.verdict),
        h('span', { class: 'muted' }, `Risk index ${fmt(t.risk)}`)))),
      h('p', {}, h('strong', {}, `${fired} of 3 fictional trials`), ' end in Fired. Combined fitness (mean of the three): ', h('span', { class: 'px' }, fmt(result.fitness)), '.'),
      h('p', { class: 'muted' }, `Avatar age: ${game.age} (0% weight). Scores and the risk index follow this game's made-up rules, not any real workplace.`),
      h('p', { class: 'muted' }, 'SDG 8, decent work: on time, working with others and a realistic workload are what this review rewards. ',
        h('button', { class: 'link', type: 'button', onclick: openSdg }, 'About SDG 8')),
      h('h3', {}, 'Day by day (Routine trial)'),
      h('table', { class: 'plain' },
        h('thead', {}, h('tr', {}, ['Day', 'Collaboration', 'Attendance', 'Delivery', 'Score'].map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, routine.days.map((d, i) => h('tr', {}, h('th', { scope: 'row' }, `Day ${i + 1}`), [d.C, d.A, d.W, d.score].map((v) => h('td', {}, fmt(v))))))),
      h('h3', {}, 'Every decision and what it did'),
      historyList(game.live.steps)));
  const run = game.runId; // naming your character redraws this screen: play the ending only once
  if (!reducedMotion && game.cutsceneRun !== run) game.cutsceneRun = run, playCutscene(routine.verdict, game.level.cast, () => openShare(routine.score, routine.verdict, ending(game.profile, game.plan)));
}

// ---------- modals: People, SDG 8, leave ----------

// Who is who: bosses by seniority on top, then you and your teammates.
function orgChart(trust) {
  const cast = game.level.cast;
  const rank = (p) => (/Big Boss|Director/.test(p.title) ? 0 : /Manager/.test(p.title) ? 1 : 2);
  const node = (p) => {
    const i = cast.indexOf(p), kn = game.known[i];
    return h('li', { class: 'org-node' }, portrait(cast, i), h('strong', {}, p.name), h('span', { class: 'muted' }, p.title),
      h('span', { class: `org-trust ${mood(trust[i])}`, title: 'Trust out of 100' }, `Trust ${trust[i]}`,
        kn.like && h('span', { title: `Likes ${PHRASE.like[kn.like]}` }, icon('heart', 's16')),
        kn.dislike && h('span', { title: `Dislikes ${PHRASE.dislike[kn.dislike]}` }, icon('alert', 's16'))));
  };
  const you = h('li', { class: 'org-node you' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, game.name[0]), h('strong', {}, game.name), h('span', { class: 'muted' }, 'You'));
  const bosses = [0, 1, 2].map((r) => cast.filter((p) => p.kind === 'boss' && rank(p) === r).map(node)).filter((row) => row.length);
  return h('div', { class: 'org', role: 'group', 'aria-label': 'Organisation chart, most senior first' },
    [...bosses, [you, ...cast.filter((p) => p.kind !== 'boss').map(node)]].map((row) => h('ul', { class: 'org-tier' }, row)));
}

// intro: the first look when an office starts shows the chart alone; later it is chart plus details.
function openPeople(intro = false) {
  if (!game.profile) return;
  const trust = game.live.state.trust;
  openModal({ title: intro ? 'Meet your office' : 'Who is who', build(body, modal) {
    body.append(h('p', { class: 'muted' }, 'Bosses on top, your team below. Open this any time with the people button.'), orgChart(trust));
    if (intro) { body.append(pill('Got it', () => modal.close())); return; }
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

        // Plain summary on the same basis as the final review (a normal week), top changes only.
        const tips = steps.filter((st) => st.slotIndex >= prefix.length && (!complete || best.plan[st.slotIndex] !== plan[st.slotIndex]));
        const mineWeek = complete ? evaluate(profile, plan).trials[0].score : null;
        const bestWeek = best.trials[0].score;
        const better = !complete || bestWeek > mineWeek + 0.05;
        plain.replaceChildren(...[
          complete
            ? h('p', {}, 'Your week: ', h('strong', {}, fmt(mineWeek)), ' / A better week: ', h('strong', {}, fmt(Math.max(bestWeek, mineWeek))), ' (out of 100).')
            : h('p', {}, 'Here is one good way to finish the week.'),
          tips.length && better
            ? [h('ol', { class: 'history' }, tips.slice(0, 3).map((st) => h('li', {}, h('strong', {}, `Day ${st.day + 1}, ${st.title}: `), st.label))),
              tips.length > 3 && h('p', { class: 'muted' }, `And ${tips.length - 3} more, listed in the search details below.`)]
            : h('p', {}, 'Nothing to change. Nice work.')].flat().filter(Boolean));
      }

      plain.append(h('p', {}, 'Looking for a better week...'));
      // Open by default: the live search and chart are the point of this panel.
      body.append(plain, h('details', { class: 'more', open: true, ontoggle: () => drawChart(chart, chartData) },
        h('summary', {}, 'Watch the ants search: Ant Colony Optimization vs random search'),
        h('p', {}, complete
          ? 'Your finished week, replayed under three trials: a normal week, commute trouble and a deadline rush. Two searches then look for the week with the best average over all three (the fitness), which is why these numbers can differ from your final review.'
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
  ({ levels: leaveToLevels, people: () => openPeople(), sound: toggleSound, help: startTour })[btn.dataset.nav]();
});
// Keyboard shortcuts in a decision: A/B/C or 1/2/3 pick an option at once.
document.addEventListener('keydown', (e) => {
  if (modalOpen() || document.querySelector('.tour') || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  // While people are talking, Space and Enter move the conversation on and A/B/C wait.
  if (talk && talk.box.isConnected) {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); talk.advance(); }
    return;
  }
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
