# DontGetFired

![DontGetFired: would you survive 3 days at work?](assets/cover.png)

**[Play it in your browser](https://mewhacks.github.io/dont-get-fired/)** - on a phone or a computer, with no install and no sign-up.

You are the new hire. You have three days, limited time and energy, and colleagues with likes and dislikes they will not tell you about. Finish the week and you are **Retained**, on a **Warning**, or **Fired**.

## The problem

**Who it is for:** interns, fresh graduates and experienced employees who want to practise everyday workplace decisions.

**What goes wrong:** late arrivals, competing deadlines and strained relationships build up over several days, and it is easy to miss how one choice affects the next.

**The question to solve:** with limited time and energy each day, which choice should you make at every decision to end the week with the best possible review?

**Why it matters:** the game supports UN Sustainable Development Goal 8 (Decent Work and Economic Growth). It is a safe place to practise punctuality, collaboration and workload planning, and then to see which choices would have worked better. Everything in it is fictional.

## Features

### Play

- **One click to start.** A new player goes straight into Level 1. Career stage, office and name are optional.
- **Dialogue-game decisions.** A short conversation, then three options. Each shows its cost in time and energy, the work it earns and whose trust it moves.
- **Hidden personalities.** Everyone has one like and one dislike, rolled fresh each run. You learn them by watching reactions.
- **Job security meter.** See where your week stands after every choice: below 55 you are fired, 70 or more is safe.
- **Ten offices, three career stages** (Intern, Fresh Graduate, Experienced), from a two-person corner to a full floor with a board room.
- **A 3D office** where you and your colleagues walk, react and talk.

### Your ending

- **First-person finale.** Carry your box past staring colleagues, take a warning letter across the desk, or walk into applause and confetti.
- **Five work styles:** Lone Wolf, Team Player, Clockwork, Straight Talker or Corner-Cutter.
- **Character cards** that reveal what everyone really liked.

### Share

- **Result poster** with its own colour and mascot for each work style. Download it, or send it to Instagram or LinkedIn.
- **"Beat my score" links.** A friend opens your link, sees your score and plays the same office and career stage.

### See a better week

After your review, an **Ant Colony Optimization** search replays your week and shows what it would change, in plain language. The technical section below it has:

- ACO against a random-search baseline, with a live chart and a fixed seed
- the same plan scored under three trials: Routine, Commute disruption and Deadline pressure
- what-if sliders for starting trust, arrival delay and work target

### Comfort

- Works on phones and wide screens
- Keyboard play (A, B, C or 1, 2, 3), screen reader labels and reduced-motion support
- Synthesised sound effects with a mute button
- A spotlight "How to play" tour

## How it works

```mermaid
flowchart LR
    L["Office data<br>js/levels/"] --> S["Rules and score<br>js/sim.js"]
    P["Your choice<br>A, B or C"] --> S
    S --> G["Screen and 3D office<br>js/game.js, js/render/"]
    G --> P
    S <--> A["Ant colony search<br>js/aco.js"]
    A --> R["A better week<br>shown beside yours"]
```

The game and the search score plans with the same file, `js/sim.js`. A plan therefore gets the same score whether you played it or an ant built it.

### The game logic

1. A week is three days. Each decision has three choices, and each choice costs time and energy.
2. A choice can add work done, add lateness, and raise or lower trust. A person's hidden like or dislike adds or removes 10 trust.
3. At the end of each day you get a score out of 100 from three parts:

   `day score = wC x Collaboration + wA x Attendance + wW x Delivery`

   Collaboration is how much bosses and colleagues trust you. Attendance drops with lateness. Delivery is work done against the day's target. The weights depend on the career stage:

   | Career stage | Collaboration | Attendance | Delivery |
   |---|---:|---:|---:|
   | Intern | 45% | 35% | 20% |
   | Fresh Graduate | 35% | 30% | 35% |
   | Experienced | 30% | 20% | 50% |

4. Trust carries over to the next day. Time, energy, lateness and work reset.
5. The week's score is the average of the days: 70 or more is Retained, 55 or more is Warning, below that is Fired.

### The optimisation problem

| Part | In this game |
|---|---|
| Decision variables | One choice (A, B or C) for every decision in the week |
| Objective (maximise) | Fitness: the week's score, averaged over three trials |
| Constraints | Each day's time and energy budget. Choice C is always free, so a plan can always be finished |
| Search space | Up to 3^n plans for n decisions: 729 in Level 1, about 387 million in Level 10 |

The three trials are a normal week, commute trouble (10 minutes late every day) and deadline pressure (bosses trust you less and want more work). Averaging them favours plans that still hold up when a week goes badly.

It is hard to solve by hand because choices affect each other: energy spent now limits later choices that day, and trust carries into tomorrow. Checking every plan is fine for Level 1 but not for Level 10, so the game searches for a good plan instead. A search like this finds a strong plan, not a guaranteed best one.

### How Ant Colony Optimization is used

**Why ACO:** a week is a sequence of separate choices, which maps naturally onto the path an ant walks. Linear programming does not fit these branching choices directly, and checking every plan only works for small cases.

Picture the week as a path: one step per decision, with three branches at each step. An ant walks the path from start to end, and that walk is one complete plan.

| ACO idea | In this game |
|---|---|
| Ant | Builds one plan, decision by decision, using only choices it can afford |
| Pheromone (`tau`) | A number for each choice at each decision: how often good plans used it |
| Heuristic (`eta`) | How much the choice raises today's score right now |
| Chance of picking a choice | Proportional to `tau^1 x eta^2` |
| Evaporation | After each round, all pheromone is multiplied by 0.8 |
| Deposit | The best ant of the round adds `fitness / 100` to each choice it took |
| Limits | Pheromone stays between 0.05 and 5, so no choice is ever ruled out |
| Budget | 24 ants x 25 rounds = 600 plans |

How it fits into the game:

1. After your final review you press **See a better week**.
2. The search takes your run: the office, career stage and this run's hidden likes and dislikes. It knows those likes and dislikes, which you had to discover while playing.
3. It runs in small chunks, so the page keeps responding and the chart updates live.
4. The best plan is compared with yours, decision by decision.

**Is it better than guessing?** A random search gets the same 600 plans and the same rules. In the test benchmark (Level 5, Fresh Graduate, ten seeds) the median best score was **84.84 for ACO and 83.82 for random search**. That is a small lead, ACO takes longer to run, and random search can win on a particular seed. Where there are 20,000 plans or fewer left, the game also checks all of them and shows the true best. The tests also check both searches against a tiny version with two decisions and nine plans, where the best answer is known.

Full formulas are in [docs/simulation.md](docs/simulation.md).

## Run it locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

Opening `index.html` directly does not work, because browsers block JavaScript modules on `file://` pages. After pulling changes, hard-refresh with Cmd/Ctrl+Shift+R.

Add `?debug` to the address to get an "Unlock all" toggle on the office screen.

## Built with

Plain HTML, CSS and JavaScript modules, plus a vendored copy of Three.js. No build step, no dependencies to install and no server: progress and name stay in your browser. It is hosted on GitHub Pages.

## Project layout

| Path | What |
|---|---|
| `index.html`, `styles.css` | Page shell and styles |
| `js/sim.js` | Rules, scoring, hidden preferences, endings (no DOM) |
| `js/aco.js`, `js/rng.js` | Ant colony search, random baseline, seeded random numbers |
| `js/game.js` | Game flow and screens |
| `js/cutscene.js` | First-person endings |
| `js/share.js` | Result poster |
| `js/ui.js`, `js/tour.js`, `js/sfx.js` | UI helpers, tour, sound |
| `js/levels/` | The ten offices as data |
| `js/render/` | The 3D office |
| `assets/`, `vendor/` | Images, and third-party code with its licences |
| `tests/` | Rules, level data and layout tests |
| `docs/` | [Rules and search](docs/simulation.md), [level data](docs/levels.md), [3D view](docs/rendering.md) |
| `DESIGN.md` | Visual design notes |

## Tests

```sh
node --test tests/*.test.mjs
```

Needs Node 20 or newer. The tests cover the rules, scoring, search and level data. The interface, sound and 3D scenes are checked by hand.

## Balance note

Over 1,500 random casts per office and career stage, always picking the first affordable option never ended in Fired, and was Retained in almost every run on Levels 1 to 6. The levels have not been rebalanced for this.
