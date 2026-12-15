// Ant Colony Optimization and a matched random baseline over the layered choice graph.
// Each slot is a layer; a path picks one feasible choice per layer. See docs/simulation.md.

import { TRIALS, initState, cloneState, applyChoice, components, feasible, summariseStates } from './sim.js';
import { makeRng, subSeed, STREAM_ACO, STREAM_RANDOM } from './rng.js';

export const ACO_DEFAULTS = Object.freeze({
  ants: 24, iterations: 25, alpha: 1, beta: 2, evaporation: 0.8, tauMin: 0.05, tauMax: 5, keepTop: 5
});

// Lexicographic order on plans: the stable tie-break between equal scores.
function planBefore(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
}

// Creates a search that is advanced in small steps so the page can stay responsive.
//   method: 'aco' or 'random'. prefix: choices already locked in (kept as they are).
// Both methods draw from the same feasible choice sets and spend the same path budget.
export function createSearch({ profile, prefix = [], seed = 1, method = 'aco', params = {} }) {
  const p = { ...ACO_DEFAULTS, ...params };
  const n = profile.slots.length;
  const budget = p.ants * p.iterations;
  const rng = makeRng(subSeed(seed, method === 'aco' ? STREAM_ACO : STREAM_RANDOM));
  const tau = profile.slots.map(() => [1, 1, 1]);

  // States after the locked prefix, one per trial. Cloned for every path.
  const base = TRIALS.map((trial) => {
    const s = initState(profile, trial);
    for (let i = 0; i < prefix.length; i++) applyChoice(profile, trial, s, i, prefix[i]);
    return s;
  });

  let evaluations = 0;
  let iteration = 0;
  let inIteration = 0;
  let iterBest = null;
  let best = null;
  const bestSoFar = []; // one entry per path evaluation
  const iterationBest = []; // one entry per finished iteration
  const top = new Map(); // distinct plans by key

  function partialMean(states) {
    let sum = 0;
    for (const s of states) sum += components(profile, s).score;
    return sum / states.length;
  }

  function buildPath() {
    const states = base.map(cloneState);
    const plan = prefix.slice();
    for (let i = prefix.length; i < n; i++) {
      const ok = feasible(profile, states[0], i);
      const weights = [0, 0, 0];
      let total = 0;
      let before = 0;
      if (method === 'aco') before = partialMean(states);
      for (let c = 0; c < 3; c++) {
        if (!ok[c]) continue;
        if (method === 'aco') {
          // Heuristic: immediate change in the partial day score, averaged over trials.
          let after = 0;
          for (let t = 0; t < states.length; t++) {
            const k = cloneState(states[t]);
            const r = applyChoice(profile, TRIALS[t], k, i, c);
            after += r.dayClosed ? r.dayClosed.score : components(profile, k).score;
          }
          after /= states.length;
          const eta = 1 + Math.max(0, after - before) / 100;
          weights[c] = Math.pow(tau[i][c], p.alpha) * Math.pow(eta, p.beta);
        } else {
          weights[c] = 1;
        }
        total += weights[c];
      }
      let pick = -1;
      let r = rng() * total;
      for (let c = 0; c < 3; c++) {
        if (!ok[c]) continue;
        pick = c;
        r -= weights[c];
        if (r < 0) break;
      }
      for (let t = 0; t < states.length; t++) applyChoice(profile, TRIALS[t], states[t], i, pick);
      plan.push(pick);
    }
    const summary = summariseStates(states);
    return { plan, fitness: summary.fitness, trials: summary.trials };
  }

  function record(path) {
    evaluations++;
    if (!best || path.fitness > best.fitness + 1e-12 ||
        (Math.abs(path.fitness - best.fitness) <= 1e-12 && planBefore(path.plan, best.plan))) best = path;
    bestSoFar.push(best.fitness);
    const key = path.plan.join('');
    if (!top.has(key)) {
      top.set(key, path);
      if (top.size > p.keepTop * 4) trimTop();
    }
  }

  function sortedTop() {
    return [...top.values()].sort((a, b) => (b.fitness - a.fitness) || (planBefore(a.plan, b.plan) ? -1 : 1));
  }

  function trimTop() {
    const keep = sortedTop().slice(0, p.keepTop);
    top.clear();
    for (const k of keep) top.set(k.plan.join(''), k);
  }

  function endIteration() {
    if (method === 'aco' && iterBest) {
      // Every ant of the iteration used the same pheromone snapshot; update once, here.
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) tau[i][c] *= p.evaporation;
      for (let i = prefix.length; i < n; i++) tau[i][iterBest.plan[i]] += iterBest.fitness / 100;
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) tau[i][c] = Math.min(p.tauMax, Math.max(p.tauMin, tau[i][c]));
    }
    iterationBest.push(iterBest.fitness);
    iteration++;
    inIteration = 0;
    iterBest = null;
  }

  return {
    method, budget, seed,
    get done() { return evaluations >= budget; },
    // Evaluate up to `count` more paths. Returns how many were evaluated.
    step(count) {
      let did = 0;
      while (did < count && evaluations < budget) {
        const path = buildPath();
        record(path);
        if (!iterBest || path.fitness > iterBest.fitness) iterBest = path;
        inIteration++;
        did++;
        if (inIteration === p.ants) endIteration();
      }
      return did;
    },
    snapshot() {
      return {
        method, seed, budget, evaluations, rollouts: evaluations * TRIALS.length, iteration,
        best, bestSoFar: bestSoFar.slice(), iterationBest: iterationBest.slice(),
        top: sortedTop().slice(0, p.keepTop), tau: tau.map((row) => row.slice())
      };
    }
  };
}

// Run a search to the end in one go (tests and small jobs).
export function runSearchSync(options) {
  const s = createSearch(options);
  while (!s.done) s.step(1000);
  return s.snapshot();
}

// Run a search in chunks that yield to the browser. `token.cancelled = true` stops it;
// a cancelled run resolves with { cancelled: true } and never calls onProgress again.
export async function runSearch(options, { chunk = 12, onProgress, token = {} } = {}) {
  const s = createSearch(options);
  while (!s.done) {
    if (token.cancelled) return { ...s.snapshot(), cancelled: true };
    s.step(chunk);
    if (token.cancelled) return { ...s.snapshot(), cancelled: true };
    if (onProgress) onProgress(s.snapshot());
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return { ...s.snapshot(), cancelled: false };
}
