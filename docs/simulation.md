# Simulation and search

`js/sim.js` is the single source of rules. The live game, the day recap, the results screen and both searches call it, so a plan always scores the same wherever it is evaluated. It has no DOM, no randomness and no rendering. `js/aco.js` holds the two searches and `js/rng.js` the seeded random numbers they use.

## Plans

A level has 3 days with the same number of decision slots each day. A **plan** is an array with one entry per slot in order, each `0`, `1` or `2` for choice a, b or c. A shorter array is a **prefix** (the decisions made so far).

A choice is feasible only if the day's remaining time and energy can pay for it. Choice c is always free, so a day can always be finished.

## State and daily reset

Per trial the state holds trust per person, remaining time and energy, work lateness, meeting lateness and work credit earned today.

- Clock-in slots add their `late` minutes to work lateness; meeting slots add theirs to meeting lateness (summed if a day has two meetings).
- Trust changes are added, then an optional `rule` is applied using trust from *before* the choice, then trust is clipped to 0..100.
- When the last slot of a day is committed the day is scored. Trust carries over; time, energy, lateness and work credit reset.

## Hidden preferences

`rollPrefs(level, rng)` gives each person one hidden **like** (prompt, upfront, solo or team) and one hidden **dislike** (late, skip, solo, upfront or team), never the same style. The random source is injected, so `js/sim.js` stays pure.

A choice whose style matches a like adds `PREF_BONUS` (10) trust, one matching a dislike subtracts 10, on top of the normal trust changes. Only people the choice touches react: those named in its trust map, those listed in the slot's `with`, and for clock-in slots every boss.

## Scoring

```text
C = 0.5 x mean(boss trust) + 0.5 x mean(colleague trust)
A = clamp(100 - 2 x work lateness minutes - meeting lateness minutes, 0, 100)
W = clamp(100 x work credit earned / daily work target, 0, 100)
dayScore   = wC x C + wA x A + wW x W
trialScore = mean of the three dayScores
fitness    = mean of the three trialScores      (what the search maximizes)
riskIndex  = 100 - trialScore
```

| Career stage | wC | wA | wW | Work target at Level 5 |
|---|---:|---:|---:|---:|
| Intern | 0.45 | 0.35 | 0.20 | 7 |
| Fresh Graduate | 0.35 | 0.30 | 0.35 | 8 |
| Experienced | 0.30 | 0.20 | 0.50 | 9 |

Work targets are set per level in the level file. Verdict per trial: **Retained** at 70 or more, **Warning** from 55, **Fired** below 55. Avatar name and age are not inputs to any of this.

Worked example (tested): Level 5, Fresh Graduate, choice c in all four Day 1 slots, Routine trial gives C = 48, A = 35, W = 0, dayScore = 27.3.

## Trials

Every plan is replayed under three fixed trials.

| Trial | Change |
|---|---|
| Routine | None. |
| Commute disruption | +10 minutes work lateness every day. |
| Deadline pressure | Every boss starts 10 trust lower; the daily work target rises by a quarter, rounded, at least 1 (that is +2 at Level 5). |

The Compare plans panel adds three what-if settings applied before the trial's own change: starting trust offset (-10..10, everyone), daily arrival delay (0..15 minutes) and work target offset (0..2). The live game always uses zeros; a search takes a snapshot of the sliders when it starts.

## Ant Colony Optimization

The search space is a layered graph: one layer per slot, one node per feasible choice.

- Pheromone `tau[slot][choice]` starts at 1.
- 24 ants per iteration, 25 iterations: 600 complete plans. Each plan is scored in all 3 trials (1800 rollouts).
- An ant picks among feasible choices with probability proportional to `tau^1 x eta^2`, where `eta = 1 + max(0, change in the partial day score, averaged over the three trials) / 100`. The partial score uses the same component formulas on cloned in-progress states.
- All ants in an iteration read the same pheromone. After the iteration: `tau = 0.8 x tau`, then the iteration's best plan adds `fitness / 100` on each unlocked slot it used, then `tau` is clamped to [0.05, 5].
- Global best ties are broken by plan order (a before b before c, earliest slot first). The five best distinct plans are kept.
- A locked prefix is replayed once and never changed by the search.

**Random baseline:** the same budget, prefix, profile and feasible sets, choosing uniformly.

**Seeds:** one parent seed is shown in the panel. ACO uses `subSeed(parent, 1)` and random uses `subSeed(parent, 2)` (see `js/rng.js`), so the two streams are independent and a run can be repeated exactly.

**Responsiveness:** `runSearch` evaluates a few plans, reports a snapshot, then yields to the browser. Setting `token.cancelled` stops it; the game also ignores any snapshot from a search whose token is no longer current, so a late result cannot overwrite a newer game.

`enumerate` scores every feasible plan. It is used by the tests as an oracle and by the panel when 3^(open slots) is at most 20,000, to show the true best next to the searches.

## Tests

`node --test tests/` runs:

- `tests/sim.test.mjs`: the worked example, determinism, name and age invariance, budgets, daily reset, the trust rule, trials, what-if clamping, verdict thresholds, a nine-plan oracle, search repeatability, monotonic best-so-far, prefix preservation, cancellation, and a ten-seed benchmark that prints measured medians.
- `tests/levels.test.mjs`: shape and balance of all ten levels (see docs/levels.md).
- `tests/render-layout.test.mjs`: office layout and pathfinding (see docs/rendering.md).
