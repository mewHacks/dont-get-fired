import test from 'node:test';
import assert from 'node:assert/strict';
import level05 from '../js/levels/level05.js';
import { makeProfile, evaluate, trace, enumerate, isFeasiblePlan, feasible, initState, applyChoice, TRIALS, verdict } from '../js/sim.js';
import { createSearch, runSearchSync, runSearch } from '../js/aco.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const C = 2, A = 0, B = 1;

// Two slots, three choices each, budgets that allow all nine plans.
const tiny = {
  id: 'tiny', number: 0, title: 'Tiny', summary: '', budgets: { time: 10, energy: 10 },
  workTarget: { intern: 4, freshGraduate: 5, experienced: 6 }, rooms: ['lobby', 'openOffice'],
  cast: [
    { id: 'bo', name: 'Bo', kind: 'boss', title: 'Lead', startTrust: 50, home: 'openOffice', style: '' },
    { id: 'cy', name: 'Cy', kind: 'colleague', title: 'Peer', startTrust: 50, home: 'openOffice', style: '' }
  ],
  days: [{ slots: [
    { id: 'd1s1', type: 'clockIn', room: 'lobby', with: [], title: 'In', situation: '', choices: [
      { id: 'd1s1a', label: 'a', time: 1, energy: 1, work: 0, late: 0, trust: {}, outcome: '' },
      { id: 'd1s1b', label: 'b', time: 0, energy: 1, work: 0, late: 5, trust: { bo: 3 }, outcome: '' },
      { id: 'd1s1c', label: 'c', time: 0, energy: 0, work: 0, late: 20, trust: {}, outcome: '' }] },
    { id: 'd1s2', type: 'task', room: 'openOffice', with: [], title: 'Task', situation: '', choices: [
      { id: 'd1s2a', label: 'a', time: 4, energy: 4, work: 6, late: 0, trust: { bo: 5 }, outcome: '' },
      { id: 'd1s2b', label: 'b', time: 2, energy: 2, work: 3, late: 0, trust: { cy: 9 }, outcome: '' },
      { id: 'd1s2c', label: 'c', time: 0, energy: 0, work: 0, late: 0, trust: { bo: -5 }, outcome: '' }] }
  ] }]
};

test('worked example: Level 5 Fresh Graduate, all option C on day 1', () => {
  const p = makeProfile(level05, 'freshGraduate');
  const day = evaluate(p, [C, C, C, C]).trials[0].days[0];
  near(day.C, 48); near(day.A, 35); near(day.W, 0); near(day.score, 27.3);
});

test('replay is deterministic and ignores avatar name and age', () => {
  const plan = [A, B, B, B, B, A, A, B, A, A, B, B];
  const a = evaluate(makeProfile(level05, 'intern'), plan);
  const b = evaluate(makeProfile({ ...level05, playerName: 'Zed', avatarAge: 61 }, 'intern'), plan);
  assert.deepEqual(a.trials, b.trials);
  assert.equal(a.fitness, b.fitness);
});

test('budgets: infeasible choices are refused and the plan check agrees', () => {
  const p = makeProfile(level05, 'freshGraduate');
  // A, B(2,2), A(2,2) leaves 3 time: the 4-time brief is out.
  assert.equal(isFeasiblePlan(p, [A, B, A, A]), false);
  assert.throws(() => evaluate(p, [A, B, A, A]));
  const s = initState(p, TRIALS[0]);
  [A, B, A].forEach((c, i) => applyChoice(p, TRIALS[0], s, i, c));
  assert.deepEqual(feasible(p, s, 3), [false, true, true]);
});

test('daily reset: budgets, lateness and work reset, trust carries over', () => {
  const p = makeProfile(level05, 'freshGraduate');
  const s = initState(p, TRIALS[1]);
  [C, A, C, C].forEach((c, i) => applyChoice(p, TRIALS[1], s, i, c));
  assert.equal(s.time, 8); assert.equal(s.energy, 7); assert.equal(s.work, 0);
  assert.equal(s.workLate, 10); assert.equal(s.meetLate, 0);
  assert.equal(s.trust[1], 47); // Erin 35 + 12 carried into day 2
  assert.equal(s.days.length, 1);
});

test('trust rule: going to Dr Sina directly is worth less while Erin distrusts you', () => {
  const p = makeProfile(level05, 'freshGraduate');
  const low = trace(p, [C, C, C, C, C, C, C, C, C, B]);
  const high = trace(p, [C, A, C, C, C, C, C, C, C, B]); // Erin +12 -> 47 on day 1
  assert.equal(low.steps[9].ruleFired, true);
  assert.equal(low.steps[9].trustDelta[0], 3);
  assert.equal(high.steps[9].ruleFired, false);
  assert.equal(high.steps[9].trustDelta[0], 7);
});

test('trials: commute adds lateness, deadline lowers boss trust and raises the target', () => {
  const p = makeProfile(level05, 'freshGraduate');
  const [routine, commute, deadline] = TRIALS.map((t) => initState(p, t));
  assert.equal(commute.workLate, 10);
  assert.equal(deadline.trust[0], 45); assert.equal(deadline.trust[1], routine.trust[1]);
  assert.equal(deadline.target, 10); assert.equal(routine.target, 8);
});

test('traits shift every trial and are clamped', () => {
  const p = makeProfile(level05, 'freshGraduate', { trustOffset: 50, arrivalDelay: 5, targetOffset: 1 });
  const s = initState(p, TRIALS[1]);
  assert.equal(s.trust[0], 65); assert.equal(s.workLate, 15); assert.equal(s.target, 9);
});

test('verdict thresholds', () => {
  assert.equal(verdict(70), 'Retained'); assert.equal(verdict(69.99), 'Warning');
  assert.equal(verdict(55), 'Warning'); assert.equal(verdict(54.99), 'Fired');
});

test('oracle: nine-plan fixture bounds both searches', () => {
  const p = makeProfile(tiny, 'freshGraduate');
  const all = enumerate(p);
  assert.equal(all.count, 9);
  for (const method of ['aco', 'random']) {
    const r = runSearchSync({ profile: p, seed: 7, method });
    assert.equal(r.evaluations, 600);
    assert.equal(r.rollouts, 1800);
    assert.ok(r.best.fitness <= all.best.fitness + 1e-9);
    near(r.best.fitness, all.best.fitness); // 600 samples of 9 plans must find the best
    assert.deepEqual(r.best.plan, all.best.plan);
  }
});

test('search: same seed repeats, best-so-far never decreases, plans stay feasible', () => {
  const p = makeProfile(level05, 'experienced');
  const a = runSearchSync({ profile: p, seed: 42, method: 'aco' });
  const b = runSearchSync({ profile: p, seed: 42, method: 'aco' });
  assert.deepEqual(a.best.plan, b.best.plan);
  assert.deepEqual(a.bestSoFar, b.bestSoFar);
  for (let i = 1; i < a.bestSoFar.length; i++) assert.ok(a.bestSoFar[i] >= a.bestSoFar[i - 1]);
  assert.equal(a.iterationBest.length, 25);
  assert.ok(a.iterationBest.some((v, i) => i > 0 && v < a.iterationBest[i - 1]), 'iteration-best should fluctuate');
  for (const t of a.top) assert.ok(isFeasiblePlan(p, t.plan));
  near(evaluate(p, a.best.plan).fitness, a.best.fitness);
  for (const row of a.tau) for (const v of row) assert.ok(v >= 0.05 && v <= 5);
});

test('search: a locked prefix is preserved', () => {
  const p = makeProfile(level05, 'freshGraduate');
  const prefix = [C, B, C, B];
  for (const method of ['aco', 'random']) {
    const r = runSearchSync({ profile: p, seed: 3, method, prefix });
    for (const t of r.top) assert.deepEqual(t.plan.slice(0, 4), prefix);
  }
});

test('search: cancellation stops early and reports it', async () => {
  const p = makeProfile(level05, 'freshGraduate');
  const token = {};
  let calls = 0;
  const r = await runSearch({ profile: p, seed: 1, method: 'aco' }, { token, onProgress: () => { if (++calls === 2) token.cancelled = true; } });
  assert.equal(r.cancelled, true);
  assert.ok(r.evaluations < 600);
  assert.equal(calls, 2);
});

test('benchmark: ten seeds, 600 paths per method (measured, printed)', () => {
  const p = makeProfile(level05, 'freshGraduate');
  const med = (xs) => { const s = [...xs].sort((x, y) => x - y); return (s[4] + s[5]) / 2; };
  const out = {};
  for (const method of ['aco', 'random']) {
    const t0 = performance.now();
    const scores = [];
    for (let seed = 1; seed <= 10; seed++) scores.push(runSearchSync({ profile: p, seed, method }).best.fitness);
    out[method] = { median: med(scores), ms: (performance.now() - t0) / 10 };
  }
  console.log(`benchmark level05 freshGraduate: ACO median ${out.aco.median.toFixed(2)} (${out.aco.ms.toFixed(1)} ms/run), ` +
    `random median ${out.random.median.toFixed(2)} (${out.random.ms.toFixed(1)} ms/run), 600 paths each`);
  assert.ok(out.aco.median > 0 && out.random.median > 0);
});

test('hidden preferences shift trust, and only when a preference is hit', async () => {
  const { rollPrefs, ending } = await import('../js/sim.js');
  const { makeRng } = await import('../js/rng.js');
  const { LEVELS } = await import('../js/levels/index.js');
  const lv = LEVELS[1];
  const prefs = rollPrefs(lv, makeRng(7));
  assert.deepEqual(prefs, rollPrefs(lv, makeRng(7)));
  const plan = makeProfile(lv, 'intern').slots.map((_, i) => (i % 3 === 0 ? 0 : 2));
  const base = evaluate(makeProfile(lv, 'intern'), plan).fitness;
  const withPrefs = makeProfile(lv, 'intern', undefined, prefs);
  assert.notEqual(evaluate(withPrefs, plan).fitness, base);
  assert.ok(ending(withPrefs, plan).liked > 0);
});

test('hidden preferences: every style but on-time can be disliked, never the liked one, worth PREF_BONUS', async () => {
  const { rollPrefs, DISLIKES, LIKES, PREF_BONUS } = await import('../js/sim.js');
  const { makeRng } = await import('../js/rng.js');
  assert.ok(!DISLIKES.includes('prompt'));
  for (const style of ['upfront', 'team', 'solo', 'late', 'skip']) assert.ok(DISLIKES.includes(style), style);
  const rng = makeRng(11);
  for (let n = 0; n < 200; n++) for (const p of rollPrefs(level05, rng)) {
    assert.ok(LIKES.includes(p.like) && DISLIKES.includes(p.dislike));
    assert.notEqual(p.like, p.dislike);
  }
  // Bo dislikes heads-ups: the 5-minute message (authored +3) now nets +3 - PREF_BONUS.
  const prefs = [{ like: 'solo', dislike: 'upfront' }, { like: 'team', dislike: 'late' }];
  const step = trace(makeProfile(tiny, 'intern', undefined, prefs), [B]).steps[0];
  assert.deepEqual(step.trustDelta, [3 - PREF_BONUS, 0]);
});

test('replay with the same people: the same preferences give the same profile and scores', async () => {
  const { rollPrefs } = await import('../js/sim.js');
  const { makeRng } = await import('../js/rng.js');
  const prefs = rollPrefs(level05, makeRng(3));
  const first = makeProfile(level05, 'freshGraduate', undefined, prefs);
  const again = makeProfile(level05, 'freshGraduate', undefined, prefs);
  const plan = first.slots.map(() => C);
  assert.deepEqual(again.slots.map((e) => e.choices.map((c) => c.trust)), first.slots.map((e) => e.choices.map((c) => c.trust)));
  assert.equal(evaluate(again, plan).fitness, evaluate(first, plan).fitness);
});
