// Pure simulation for DontGetFired. No DOM, no randomness, no rendering.
// The game, the day recap and the optimizer all score plans through this one file.
// Rules and formulas are documented in docs/simulation.md.

export const DIFFICULTIES = {
  intern: { id: 'intern', label: 'Intern', wC: 0.45, wA: 0.35, wW: 0.2,
    blurb: 'Easiest. Relationships and showing up count most; the work target is low.' },
  freshGraduate: { id: 'freshGraduate', label: 'Fresh Graduate', wC: 0.35, wA: 0.3, wW: 0.35,
    blurb: 'Balanced. People, punctuality and delivery weigh about the same.' },
  experienced: { id: 'experienced', label: 'Experienced', wC: 0.3, wA: 0.2, wW: 0.5,
    blurb: 'Hardest. Half the review is delivery against a high work target.' }
};

// Three fixed what-if trials. Every plan is replayed under all of them.
export const TRIALS = [
  { id: 'routine', label: 'Routine', note: 'A normal week.', lateAdd: 0, bossTrustAdd: 0, targetFactor: 0 },
  { id: 'commute', label: 'Commute disruption', note: '+10 minutes arrival lateness every day.', lateAdd: 10, bossTrustAdd: 0, targetFactor: 0 },
  { id: 'deadline', label: 'Deadline pressure', note: 'Bosses start 10 trust lower and the daily work target rises by a quarter.', lateAdd: 0, bossTrustAdd: -10, targetFactor: 0.25 }
];

export const DEFAULT_TRAITS = Object.freeze({ trustOffset: 0, arrivalDelay: 0, targetOffset: 0 });
export const RETAINED_AT = 70;
export const WARNING_AT = 55;

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function verdict(score) {
  if (score >= RETAINED_AT) return 'Retained';
  if (score >= WARNING_AT) return 'Warning';
  return 'Fired';
}

// Work style of a choice, by slot type and choice position (a, b, c).
export const STYLE_BY_TYPE = { clockIn: ['prompt', 'upfront', 'late'], meeting: ['prompt', 'upfront', 'late'], task: ['solo', 'team', 'skip'] };
export const styleOf = (type, k) => STYLE_BY_TYPE[type][k];
export const LIKES = ['prompt', 'upfront', 'solo', 'team'];
// Every style except being on time can annoy someone, so no button is always safe.
export const DISLIKES = ['late', 'skip', 'solo', 'upfront', 'team'];
export const PREF_BONUS = 10;

// Hidden per-person preferences, rolled once per run. rng returns [0, 1).
export function rollPrefs(level, rng) {
  const pick = (xs) => xs[Math.floor(rng() * xs.length)];
  return level.cast.map(() => {
    const like = pick(LIKES);
    return { like, dislike: pick(DISLIKES.filter((d) => d !== like)) };
  });
}

// An immutable description of one run: level + difficulty + trait settings.
// Avatar name and age are deliberately not part of it: they have 0% weight.
export function makeProfile(level, difficultyId, traits = DEFAULT_TRAITS, prefs = null) {
  const difficulty = DIFFICULTIES[difficultyId];
  if (!difficulty) throw new Error(`Unknown difficulty: ${difficultyId}`);
  const castIndex = {};
  level.cast.forEach((p, i) => { castIndex[p.id] = i; });
  const slots = [];
  level.days.forEach((day, d) => {
    day.slots.forEach((slot, s) => {
      slots.push({
        day: d,
        indexInDay: s,
        lastOfDay: s === day.slots.length - 1,
        slot,
        choices: slot.choices.map((c, k) => {
          const style = styleOf(slot.type, k);
          const trust = Object.entries(c.trust || {}).map(([id, delta]) => [castIndex[id], delta]);
          // Hidden preferences: people this choice touches react to its style.
          const pref = [];
          if (prefs) {
            const touched = new Set([...trust.map(([i]) => i), ...(slot.with || []).map((id) => castIndex[id]),
              ...(slot.type === 'clockIn' ? level.cast.flatMap((p, i) => (p.kind === 'boss' ? [i] : [])) : [])]); // arrival is seen by the bosses
            for (const i of touched) {
              if (prefs[i].like === style) pref.push([i, PREF_BONUS]);
              else if (prefs[i].dislike === style) pref.push([i, -PREF_BONUS]);
            }
          }
          return {
          style, pref,
          time: c.time, energy: c.energy, work: c.work,
          late: c.late || 0,
          trust: trust.concat(pref),
          rule: c.rule ? {
            ifIndex: castIndex[c.rule.ifTrust], below: c.rule.below,
            then: Object.entries(c.rule.then).map(([id, delta]) => [castIndex[id], delta])
          } : null
          };
        })
      });
    });
  });
  const t = { ...DEFAULT_TRAITS, ...traits };
  return Object.freeze({
    level, difficulty,
    traits: Object.freeze({
      trustOffset: clamp(t.trustOffset, -10, 10),
      arrivalDelay: clamp(t.arrivalDelay, 0, 15),
      targetOffset: clamp(t.targetOffset, 0, 2)
    }),
    slots, prefs,
    dayCount: level.days.length,
    bossIdx: level.cast.map((p, i) => (p.kind === 'boss' ? i : -1)).filter((i) => i >= 0),
    colleagueIdx: level.cast.map((p, i) => (p.kind === 'boss' ? -1 : i)).filter((i) => i >= 0),
    baseTarget: level.workTarget[difficultyId]
  });
}

function workTarget(profile, trial) {
  const base = profile.baseTarget + profile.traits.targetOffset;
  return base + (trial.targetFactor ? Math.max(1, Math.round(profile.baseTarget * trial.targetFactor)) : 0);
}

// Fresh state for one trial, at the morning of day 1.
export function initState(profile, trial) {
  const trust = profile.level.cast.map((p) =>
    clamp(p.startTrust + profile.traits.trustOffset + (p.kind === 'boss' ? trial.bossTrustAdd : 0), 0, 100));
  return {
    trust,
    time: profile.level.budgets.time,
    energy: profile.level.budgets.energy,
    workLate: profile.traits.arrivalDelay + trial.lateAdd,
    meetLate: 0,
    work: 0,
    target: workTarget(profile, trial),
    days: [] // finished days: { C, A, W, score }
  };
}

export function cloneState(s) {
  return { trust: s.trust.slice(), time: s.time, energy: s.energy, workLate: s.workLate,
    meetLate: s.meetLate, work: s.work, target: s.target, days: s.days.slice() };
}

// Score components of the day in progress.
export function components(profile, s) {
  let boss = 0;
  for (const i of profile.bossIdx) boss += s.trust[i];
  boss = profile.bossIdx.length ? boss / profile.bossIdx.length : 0;
  let col = 0;
  for (const i of profile.colleagueIdx) col += s.trust[i];
  col = profile.colleagueIdx.length ? col / profile.colleagueIdx.length : boss;
  const C = 0.5 * boss + 0.5 * col;
  const A = clamp(100 - 2 * s.workLate - s.meetLate, 0, 100);
  const W = clamp((100 * s.work) / s.target, 0, 100);
  const d = profile.difficulty;
  return { C, A, W, score: d.wC * C + d.wA * A + d.wW * W };
}

// Which of the three choices can be paid for right now. Budgets do not depend on the trial.
export function feasible(profile, s, slotIndex) {
  return profile.slots[slotIndex].choices.map((c) => c.time <= s.time && c.energy <= s.energy);
}

// Apply one choice in place. Returns what happened, for feedback text.
export function applyChoice(profile, trial, s, slotIndex, choiceIndex) {
  const entry = profile.slots[slotIndex];
  const c = entry.choices[choiceIndex];
  if (c.time > s.time || c.energy > s.energy) throw new Error(`Choice not affordable at slot ${slotIndex}`);
  const before = s.trust.slice();
  const ruleFired = !!(c.rule && s.trust[c.rule.ifIndex] < c.rule.below);
  s.time -= c.time;
  s.energy -= c.energy;
  s.work += c.work;
  if (entry.slot.type === 'clockIn') s.workLate += c.late;
  else if (entry.slot.type === 'meeting') s.meetLate += c.late;
  for (const [i, delta] of c.trust) s.trust[i] += delta;
  if (ruleFired) for (const [i, delta] of c.rule.then) s.trust[i] += delta;
  for (let i = 0; i < s.trust.length; i++) s.trust[i] = clamp(s.trust[i], 0, 100);
  const result = { ruleFired, trustDelta: s.trust.map((v, i) => v - before[i]), dayClosed: null };
  if (entry.lastOfDay) {
    result.dayClosed = components(profile, s);
    s.days.push(result.dayClosed);
    // Trust carries over. Everything else resets for the next morning.
    s.time = profile.level.budgets.time;
    s.energy = profile.level.budgets.energy;
    s.workLate = profile.traits.arrivalDelay + trial.lateAdd;
    s.meetLate = 0;
    s.work = 0;
  }
  return result;
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function summarise(trial, s) {
  const score = mean(s.days.map((d) => d.score));
  return { id: trial.id, label: trial.label, days: s.days.slice(), score, risk: 100 - score, verdict: verdict(score) };
}

// Replay a plan (array of choice indices 0..2, one per slot, possibly a prefix) under all trials.
// Scores cover finished days only. Throws if the plan breaks a budget.
export function evaluate(profile, plan) {
  const trials = TRIALS.map((trial) => {
    const s = initState(profile, trial);
    for (let i = 0; i < plan.length; i++) applyChoice(profile, trial, s, i, plan[i]);
    return summarise(trial, s);
  });
  return { plan: plan.slice(), complete: plan.length === profile.slots.length, trials, fitness: mean(trials.map((t) => t.score)) };
}

// Summary of states that were advanced step by step (used by the search to avoid a second replay).
export function summariseStates(states) {
  const trials = states.map((s, t) => summarise(TRIALS[t], s));
  return { trials, fitness: mean(trials.map((t) => t.score)) };
}

export function isFeasiblePlan(profile, plan) {
  const s = initState(profile, TRIALS[0]);
  for (let i = 0; i < plan.length; i++) {
    const c = profile.slots[i].choices[plan[i]];
    if (!c || c.time > s.time || c.energy > s.energy) return false;
    applyChoice(profile, TRIALS[0], s, i, plan[i]);
  }
  return true;
}

// Step-by-step log of a plan under one trial, for the recap and the results breakdown.
export function trace(profile, plan, trialId = 'routine') {
  const trial = TRIALS.find((t) => t.id === trialId);
  const s = initState(profile, trial);
  const steps = [];
  for (let i = 0; i < plan.length; i++) {
    const entry = profile.slots[i];
    const beforeScore = components(profile, s).score;
    const r = applyChoice(profile, trial, s, i, plan[i]);
    const choice = entry.slot.choices[plan[i]];
    steps.push({
      slotIndex: i, day: entry.day, slotId: entry.slot.id, title: entry.slot.title,
      choiceId: choice.id, label: choice.label,
      time: choice.time, energy: choice.energy, work: choice.work,
      late: entry.slot.type === 'task' ? 0 : choice.late || 0,
      trustDelta: r.trustDelta, ruleFired: r.ruleFired,
      scoreDelta: (r.dayClosed ? r.dayClosed.score : components(profile, s).score) - beforeScore,
      dayClosed: r.dayClosed
    });
  }
  return { steps, state: s, summary: summarise(trial, s) };
}

export const planIds = (profile, plan) => plan.map((c, i) => profile.slots[i].slot.choices[c].id);

// Every feasible completion of a prefix, scored. Only for small spaces (tests and Level 1).
export function enumerate(profile, prefix = [], limit = 200000) {
  const n = profile.slots.length;
  let best = null;
  let count = 0;
  const plan = prefix.slice();
  const start = TRIALS.map((trial) => {
    const s = initState(profile, trial);
    for (let i = 0; i < prefix.length; i++) applyChoice(profile, trial, s, i, prefix[i]);
    return s;
  });
  (function walk(i, states) {
    if (count > limit) return;
    if (i === n) {
      count++;
      const f = summariseStates(states).fitness;
      if (!best || f > best.fitness + 1e-12) best = { plan: plan.slice(), fitness: f };
      return;
    }
    const ok = feasible(profile, states[0], i);
    for (let c = 0; c < ok.length; c++) {
      if (!ok[c]) continue;
      const next = states.map((s, t) => { const k = cloneState(s); applyChoice(profile, TRIALS[t], k, i, c); return k; });
      plan[i] = c;
      walk(i + 1, next);
    }
    plan.length = i;
  })(prefix.length, start);
  return { best, count, truncated: count > limit };
}

// Ending archetype from the work styles a plan used, plus how many hidden likes/dislikes it hit.
export function ending(profile, plan) {
  const n = { prompt: 0, upfront: 0, solo: 0, team: 0, late: 0, skip: 0 };
  let liked = 0, disliked = 0;
  plan.forEach((k, i) => {
    const c = profile.slots[i].choices[k];
    n[c.style]++;
    for (const [, d] of c.pref) d > 0 ? liked++ : disliked++;
  });
  let archetype = 'Corner-Cutter';
  if ((n.late + n.skip) * 2 < plan.length) {
    archetype = [['Lone Wolf', n.solo], ['Team Player', n.team], ['Clockwork', n.prompt], ['Straight Talker', n.upfront]]
      .reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  }
  return { archetype, liked, disliked, counts: n };
}
