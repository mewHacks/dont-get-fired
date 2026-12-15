// DontGetFired game flow: level select, name pop-up, decisions, day recap, results and the
// Compare plans panel. All scoring goes through js/sim.js; the 3D office is driven through the
// renderer API in docs/rendering.md and the game keeps working if that view cannot start.

import { LEVELS } from './levels/index.js';
import { DIFFICULTIES, TRIALS, DEFAULT_TRAITS, makeProfile, evaluate, trace, feasible, enumerate } from './sim.js';
import { runSearch, ACO_DEFAULTS } from './aco.js';
import { h, icon, hydrateIcons, openModal, modalOpen, drawChart, fmt, signed, bar } from './ui.js';

const ROOM_NAMES = {
  lobby: 'Lobby', openOffice: 'Open Office', meetingRoom: 'Meeting Room', managerOffice: "Manager's Office",
  breakRoom: 'Break Room', boardRoom: 'Board Room', directorOffice: "Director's Office"
};
const AGES = ['Not set', '19', '22', '26', '34', '45', '58'];
const STORE_KEY = 'dontgetfired.progress';
const BUDGET = ACO_DEFAULTS.ants * ACO_DEFAULTS.iterations;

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

const game = {
  screen: 'levels',
  difficulty: 'intern',
  level: null, profile: null,
  name: 'Alex', age: AGES[0],
  plan: [], live: null, // live = trace of the plan so far under the Routine trial
  runId: 0, // bumped on every new run so late callbacks from an old run are ignored
  seed: 1
};
let searchToken = null;

// ---------- renderer (optional) ----------

const noop = () => {};
const stub = { loadLevel: noop, moveActor: async () => {}, gather: async () => {}, sendHome: async () => {},
  setHighlight: noop, showBubble: noop, setIdle: noop, resize: noop, dispose: noop };
let renderer = stub;

async function initRenderer() {
  try {
    const mod = await import('./render/index.js');
    renderer = mod.createRenderer({
      canvas: document.getElementById('world-canvas'),
      overlay: document.getElementById('world-overlay'),
      reducedMotion
    });
    // The world element slides and resizes between the menu and play layouts; keep the view fitted.
    new ResizeObserver(() => renderer.resize()).observe(worldEl);
    window.addEventListener('resize', () => renderer.resize());
  } catch (err) {
    console.warn('3D view unavailable, continuing without it.', err);
    renderer = stub;
    say('The 3D office view could not start on this device. The game still works from the panel.');
  }
}
// A walk must never block the game: give up waiting after a few seconds.
const settle = (p) => Promise.race([Promise.resolve(p).catch(noop), new Promise((r) => setTimeout(r, 7000))]);
function draw(fn) { try { return fn(); } catch (err) { console.warn(err); return undefined; } }
function say(text) { worldStatus.textContent = text; }

// ---------- small view helpers ----------

// 'menu': office full screen behind the main menu. 'play': office moved aside, decision box in.
function setMode(mode) { document.body.dataset.mode = mode; }

function setPanel(...nodes) {
  panel.replaceChildren(...nodes.flat().filter(Boolean));
  panel.scrollTop = 0;
  if (!modalOpen()) panel.focus({ preventScroll: true });
}
const chip = (text, tone = '', ico) => h('span', { class: `chip ${tone}` }, ico && icon(ico, 's16'), text);
const pill = (text, onclick, extra = {}) => h('button', { class: `pill ${extra.secondary ? 'secondary' : ''} ${extra.big ? 'big' : ''}`, type: 'button', onclick, disabled: extra.disabled, autofocus: extra.autofocus }, extra.icon && icon(extra.icon), text);
const verdictTag = (v) => h('span', { class: `verdict ${v}` }, icon(v === 'Retained' ? 'check' : v === 'Warning' ? 'alert' : 'x', 's16'), v);
const castName = (i) => game.level.cast[i].name;
const pips = (on, total, kind, label, now = -1) => h('span', { class: `pips ${kind}`, role: 'img', 'aria-label': label },
  Array.from({ length: total }, (_, i) => h('i', { class: i < on ? 'on' : i === now ? 'now' : '' })));

function levelMeta(level) {
  const bosses = level.cast.filter((p) => p.kind === 'boss').length;
  const colleagues = level.cast.length - bosses;
  const slots = level.days[0].slots.length;
  const meetings = level.days[0].slots.filter((s) => s.type === 'meeting').length;
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  return `${count(bosses, 'boss', 'bosses')}, ${count(colleagues, 'colleague', 'colleagues')}, ${count(slots, 'decision', 'decisions')} a day, ${count(meetings, 'meeting', 'meetings')}`;
}

function renderHud() {
  if (game.screen === 'levels' || !game.profile) { hud.hidden = true; return; }
  const s = game.live.state;
  const perDay = game.level.days[0].slots.length;
  const finished = s.days.length === game.profile.dayCount;
  const day = Math.min(game.profile.dayCount, s.days.length + 1);
  const inDay = finished ? perDay : game.plan.length - s.days.length * perDay;
  const b = game.level.budgets;
  hud.hidden = false;
  hud.replaceChildren(
    h('div', { class: 'plate who' },
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, game.name.charAt(0).toUpperCase()),
      h('div', {}, h('div', { class: 'hud-name' }, game.name), h('div', { class: 'hud-role px' }, `${game.profile.difficulty.label} / LV ${game.level.number}`))),
    h('div', { class: 'plate day' },
      h('span', { class: 'px' }, `DAY ${day}/${game.profile.dayCount}`),
      pips(inDay, perDay, 'slots', `${inDay} of ${perDay} decisions made today`, inDay)),
    h('div', { class: 'plate meters' },
      h('div', { class: 'meter' }, icon('clock', 's16'), h('span', { class: 'px' }, 'TIME'), pips(s.time, b.time, 'time', `Time ${s.time} of ${b.time}`), h('span', { class: 'px' }, String(s.time))),
      h('div', { class: 'meter' }, icon('zap', 's16'), h('span', { class: 'px' }, 'ENERGY'), pips(s.energy, b.energy, 'energy', `Energy ${s.energy} of ${b.energy}`), h('span', { class: 'px' }, String(s.energy))))
  );
}

function updateNav() {
  const inRun = !!game.profile && game.screen !== 'levels';
  document.querySelector('[data-nav="people"]').disabled = !inRun;
  document.querySelector('[data-nav="compare"]').disabled = !inRun || game.live.state.days.length === 0;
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
    preview(LEVELS[highest]);
    card = h('div', { class: 'menu-card' },
      h('h1', { class: 'logo' }, 'DontGetFired'),
      h('p', { class: 'tagline' }, 'A career survival simulation'),
      h('p', {}, 'City builders simulate a city. Career sites show a profile and a list of jobs. Here you replay a working week, watch the office react, and compare your review with the plan an ant colony finds.'),
      h('div', { class: 'menu-actions' },
        pill('Start', () => showMenu('stage'), { big: true, icon: 'arrow' }),
        pill('SDG 8: decent work', openSdg, { secondary: true, icon: 'globe' })),
      h('p', {}, 'Everything here is fictional: the people, the review and the firing risk.'));
  } else if (step === 'stage') {
    preview(LEVELS[highest]);
    card = h('div', { class: 'menu-card wide' },
      h('h1', { class: 'menu-title' }, 'Choose your career stage'),
      h('div', { class: 'stages' }, Object.values(DIFFICULTIES).map((d) => h('button', { class: 'stage-btn', type: 'button',
        onclick: () => { game.difficulty = d.id; showMenu('levels'); } },
        h('span', { class: 'tier' }, TIERS[d.id]), h('strong', {}, d.label), h('span', { class: 'blurb' }, d.blurb.replace(/^(Easiest|Balanced|Hardest)\. /, ''))))),
      h('div', { class: 'menu-foot' }, pill('Back', () => showMenu('title'), { secondary: true })));
  } else {
    const info = h('div', { class: 'level-info', 'aria-live': 'polite' });
    const play = pill('Play', () => askName(LEVELS[menuLevel]), { big: true, icon: 'arrow' });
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
        pill('Back', () => showMenu('stage'), { secondary: true }),
        h('label', { class: 'check' },
          h('input', { type: 'checkbox', checked: progress.unlockAll, onchange: (e) => { progress.unlockAll = e.target.checked; saveProgress(); showMenu('levels'); } }),
          'Unlock all (demo)'),
        play));
    select(menuLevel);
  }
  menu.replaceChildren(card);
  if (!modalOpen()) (card.querySelector('.tile[aria-pressed="true"]') || card.querySelector('button'))?.focus({ preventScroll: true });
}

function askName(level) {
  openModal({
    title: 'Name your character', narrow: true,
    build(body, modal) {
      const input = h('input', { type: 'text', id: 'char-name', maxlength: '32', autocomplete: 'off', autofocus: true, placeholder: 'Alex' });
      const age = h('select', { id: 'char-age' }, AGES.map((a) => h('option', { value: a }, a)));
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
  }
  game.profile = makeProfile(level, game.difficulty); // live settings are frozen here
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
  say(`${game.name} is walking to the ${room}.`);
  setPanel(h('div', { class: 'card' },
    h('p', { class: 'eyebrow' }, `Day ${entry.day + 1} / ${slot.title}`),
    stepsBar(entry.indexInDay, game.level.days[entry.day].slots.length),
    h('h2', {}, `Heading to the ${room}`),
    h('p', { class: 'muted' }, 'Everyone in the office moves on their own. Your decision comes up when you arrive.'),
    h('div', { class: 'row end' }, pill('Skip the walk', () => { if (run === game.runId && game.plan.length === i) showDecision(i); }, { secondary: true }))));
  draw(() => renderer.setHighlight(slot.room));
  const walkers = slot.type === 'meeting' ? ['player', ...(slot.with || [])] : ['player'];
  await settle(draw(() => (walkers.length > 1 ? renderer.gather(walkers, slot.room) : renderer.moveActor('player', slot.room))));
  if (run !== game.runId || game.plan.length !== i || game.screen !== 'play') return;
  if (panel.querySelector('.choices')) return; // the walk was skipped
  showDecision(i);
}

function showDecision(i) {
  const entry = game.profile.slots[i];
  const slot = entry.slot;
  const ok = feasible(game.profile, game.live.state, i);
  const s = game.live.state;
  let picked = -1;
  say(`${ROOM_NAMES[slot.room] || slot.room}: ${slot.title}.`);

  const confirm = pill('Confirm choice', () => commit(i, picked), { disabled: true, icon: 'check' });
  const buttons = slot.choices.map((c, k) => {
    const why = !ok[k] && (c.time > s.time && c.energy > s.energy ? 'Not enough time or energy left today'
      : c.time > s.time ? 'Not enough time left today' : 'Not enough energy left today');
    const btn = h('button', { class: 'choice', type: 'button', disabled: !ok[k], 'aria-pressed': 'false',
      onclick: () => {
        picked = k;
        buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        confirm.disabled = false;
        confirm.focus({ preventScroll: true });
      } },
      h('span', { class: 'key px', 'aria-hidden': 'true' }, 'ABC'[k]),
      h('span', { class: 'choice-label' }, c.label),
      h('span', { class: 'row' },
        chip(`${c.time} time`, '', 'clock'), chip(`${c.energy} energy`, '', 'zap'),
        slot.type !== 'task' && c.late > 0 && chip(`${c.late} min late`, 'warn', 'alert'),
        why && chip(why, 'bad', 'lock')));
    return btn;
  });

  const present = (slot.with || []).map((id) => game.level.cast.find((p) => p.id === id)).filter(Boolean);
  setPanel(h('div', { class: 'card' },
    h('p', { class: 'eyebrow' }, `Day ${entry.day + 1} / ${ROOM_NAMES[slot.room] || slot.room}`),
    stepsBar(entry.indexInDay, game.level.days[entry.day].slots.length),
    h('h2', {}, slot.title),
    h('p', { class: 'say' }, slot.situation),
    present.length > 0 && h('p', { class: 'muted' }, `With: ${present.map((p) => `${p.name} (${p.title})`).join(', ')}`),
    h('p', { class: 'muted' }, `You have ${s.time} time and ${s.energy} energy left today.`),
    h('div', { class: 'choices', role: 'group', 'aria-label': 'Your options' }, buttons),
    h('div', { class: 'row end' }, confirm)));
  buttons.find((b) => !b.disabled)?.focus({ preventScroll: true });
}

function commit(i, k) {
  if (k < 0 || game.plan.length !== i) return; // a choice can only be committed once
  const run = game.runId;
  const slot = game.profile.slots[i].slot;
  const choice = slot.choices[k];
  game.plan.push(k);
  game.live = trace(game.profile, game.plan);
  const step = game.live.steps[i];
  renderHud(); updateNav();

  const speaker = (slot.with || [])[0];
  draw(() => {
    if (!speaker) return;
    const words = choice.outcome.split(/[.,;]/)[0].split(' ');
    let line = '';
    for (const w of words) { if ((line + ' ' + w).length > 36) { line += '...'; break; } line = line ? `${line} ${w}` : w; }
    renderer.showBubble(speaker, line);
  });
  say(choice.outcome);

  const effects = [];
  step.trustDelta.forEach((d, idx) => { if (d !== 0) effects.push(chip(`${castName(idx)} trust ${signed(d)}`, d > 0 ? 'good' : 'bad', d > 0 ? 'check' : 'alert')); });
  if (choice.work > 0) effects.push(chip(`Work credit +${choice.work}`, 'good', 'briefcase'));
  if (step.late > 0) effects.push(chip(`${step.late} minutes late`, 'warn', 'clock'));
  else if (slot.type !== 'task') effects.push(chip('On time', 'good', 'clock'));
  if (choice.time || choice.energy) effects.push(chip(`Spent ${choice.time} time, ${choice.energy} energy`));
  if (!effects.length) effects.push(chip('No immediate effect'));

  const next = () => { if (run !== game.runId) return; if (step.dayClosed) showRecap(step.day); else enterSlot(i + 1); };
  setPanel(h('div', { class: 'card' },
    h('p', { class: 'eyebrow' }, `Day ${step.day + 1} / ${slot.title}`),
    h('h2', {}, choice.label),
    h('p', { class: 'say' }, choice.outcome),
    step.ruleFired && h('p', {}, chip('Trust rule', 'warn', 'alert'), ' ', choice.rule.note),
    h('div', { class: 'row' }, effects),
    h('p', { class: 'muted' }, `Today's review score moved by ${signed(Number(fmt(step.scoreDelta)))} (Routine trial).`),
    h('div', { class: 'row end' }, pill(step.dayClosed ? 'See the day review' : 'Continue', next, { icon: 'arrow', autofocus: true }))));
  panel.querySelector('.pill')?.focus({ preventScroll: true });
}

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

function showRecap(dayIndex) {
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
    h('p', { class: 'eyebrow' }, `Day ${dayIndex + 1} review / Routine trial`),
    h('div', { class: 'row' }, h('span', { class: 'score-big' }, fmt(day.score)), h('span', { class: 'muted' }, 'day score out of 100')),
    h('p', {}, `Fictional firing-risk index for the day: `, h('span', { class: 'px' }, fmt(100 - day.score)), ' out of 100.'),
    componentRows(day, game.profile.difficulty),
    h('ul', { class: 'muted' }, tips.map((t) => h('li', {}, t))),
    h('h3', {}, 'What you chose'),
    historyList(game.live.steps.filter((st) => st.day === dayIndex)),
    h('p', { class: 'muted' }, 'Verdicts only apply at the end of the week, so you can always finish all three days.'),
    h('div', { class: 'row end' },
      pill('Compare plans', openCompare, { secondary: true, icon: 'chart' }),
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
  renderHud(); updateNav();

  setPanel(
    h('div', { class: 'card' },
      h('p', { class: 'eyebrow' }, `Final review / Level ${game.level.number} / ${game.profile.difficulty.label}`),
      h('h2', {}, `${game.name}: `, verdictTag(routine.verdict)),
      h('p', {}, survived
        ? (nextLevel ? `You kept your job. Level ${nextLevel.number} is open.` : 'You kept your job on the hardest floor.')
        : 'In the Routine trial this week ends with a fictional dismissal. Replay it, or see what the ant colony would change.'),
      h('div', { class: 'trials' }, result.trials.map((t) => h('div', { class: 'trial' },
        h('h4', {}, t.label), h('span', { class: 'px' }, fmt(t.score)), verdictTag(t.verdict),
        h('span', { class: 'muted' }, `Risk index ${fmt(t.risk)}`)))),
      h('p', {}, h('strong', {}, `${fired} of 3 fictional trials`), ' end in Fired. Combined fitness (mean of the three): ', h('span', { class: 'px' }, fmt(result.fitness)), '.'),
      h('p', { class: 'muted' }, `Avatar age: ${game.age} (0% weight). Scores and the risk index follow this game's made-up rules, not any real workplace.`),
      h('div', { class: 'row end' },
        pill('Compare with ACO', openCompare, { icon: 'chart' }),
        pill('Replay this level', () => startRun(game.level), { secondary: true, icon: 'rotate' }),
        nextLevel && isUnlocked(index + 1) && pill(`Level ${nextLevel.number}`, () => startRun(nextLevel), { secondary: true, icon: 'arrow' }),
        pill('All levels', () => showMenu('levels'), { secondary: true, icon: 'house' }))),
    h('div', { class: 'card' },
      h('h3', {}, 'Day by day (Routine trial)'),
      h('table', { class: 'plain' },
        h('thead', {}, h('tr', {}, ['Day', 'Collaboration', 'Attendance', 'Delivery', 'Score'].map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, routine.days.map((d, i) => h('tr', {}, h('th', { scope: 'row' }, `Day ${i + 1}`), [d.C, d.A, d.W, d.score].map((v) => h('td', {}, fmt(v))))))),
      h('h3', {}, 'Every decision and what it did'),
      historyList(game.live.steps)));
}

// ---------- modals: People, SDG 8, leave ----------

function openPeople() {
  if (!game.profile) return;
  const trust = game.live.state.trust;
  openModal({ title: 'People', narrow: true, build(body) {
    body.append(
      h('p', { class: 'muted' }, 'Trust so far this week (Routine trial). It carries from day to day.'),
      h('ul', { class: 'people' }, game.level.cast.map((p, i) => h('li', {},
        h('span', { class: `avatar ${p.kind === 'boss' ? 'boss' : ''}`, 'aria-hidden': 'true' }, p.name.replace(/^Dr /, '').charAt(0)),
        h('div', {},
          h('strong', {}, p.name), ` / ${p.title}${p.kind === 'boss' ? ' (boss)' : ''}`,
          h('p', { class: 'muted' }, p.style),
          h('div', { class: 'kv', style: 'grid-template-columns:auto 1fr auto' }, h('span', {}, 'Trust'), bar(trust[i], trust[i] >= 60 ? 'good' : trust[i] < 40 ? 'bad' : 'warn'), h('span', { class: 'px' }, String(trust[i])))))))
    );
  } });
}

function openSdg() {
  openModal({ title: 'SDG 8: Decent Work and Economic Growth', narrow: true, build(body) {
    body.append(
      h('p', {}, 'United Nations Sustainable Development Goal 8 is about full, productive employment and decent work for all.'),
      h('p', {}, 'Keeping a job is part of that. DontGetFired is a safe place to practise three habits that help people stay in work: turning up on time, working well with others, and planning a workload that fits the hours and energy you really have.'),
      h('p', {}, 'Each week is replayable, so you can see how a late arrival, a skipped meeting or a strained relationship compounds over several days, and how a different plan changes the review.'),
      h('p', { class: 'muted' }, 'This is a fictional learning exercise. The characters, scores and firing risk are invented and do not describe real employers or real people.'));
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
    title: 'Compare plans',
    onClose: cancelSearch,
    build(body) {
      const cards = h('div', { class: 'trials' });
      const cardsNote = h('p', { class: 'muted' });
      const out = h('div', {});
      const chart = h('canvas', { class: 'chart', role: 'img', 'aria-label': 'Best score so far against plans evaluated, for ant colony and random search' });
      const chartText = h('p', { class: 'muted', role: 'status' }, 'No search has run yet.');
      const runBtn = pill(`Run ACO and random search (${BUDGET} plans each)`, start, { icon: 'target' });
      const stopBtn = pill('Stop', () => { cancelSearch(); finish('Stopped. Results so far are shown.'); }, { secondary: true });
      stopBtn.hidden = true;
      const seedInput = h('input', { type: 'number', id: 'seed', min: '1', max: '999999', value: String(seed) });

      function whatIf() { return makeProfile(level, game.difficulty, traits); }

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
          drawChart(chart, { aco: live.aco?.bestSoFar, random: live.random?.bestSoFar, player: mine, budget: BUDGET });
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
        drawChart(chart, { aco: aco.bestSoFar, random: random.bestSoFar, player: mine, budget: BUDGET });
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
      }

      body.append(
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
        chartText, out);
      showMine();
      requestAnimationFrame(() => drawChart(chart, { budget: BUDGET }));
    }
  });
}

// ---------- start ----------

hydrateIcons();
document.getElementById('dock').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-nav]');
  if (!btn || btn.disabled) return;
  ({ levels: leaveToLevels, people: openPeople, compare: openCompare, sdg: openSdg })[btn.dataset.nav]();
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
// Lets tests and the demo read the state without reaching into the module.
window.dontGetFired = { game, levels: LEVELS };

await initRenderer();
showMenu('title');
