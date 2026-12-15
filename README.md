# DontGetFired

A career survival simulation that runs entirely in the browser. You are a new employee in a fictional office. Over a three-day week you decide how to spend limited time and energy, the office reacts, and a simulated performance review says Retained, Warning or Fired. Then an Ant Colony Optimization search looks for a better week from the same starting point, next to a random-search baseline, so you can see which decisions it would change.

It supports UN Sustainable Development Goal 8 (Decent Work and Economic Growth): a safe place to practise punctuality, collaboration and workload planning. Everything in it is fictional.

## Play

Open `index.html` through any static web server. For example:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

There is no build step, no install, no login and no network request: only HTML, CSS and JavaScript modules with relative paths, so the folder works as a GitHub Pages project site as it is.

## How it works

- **Three career stages**: Intern (easiest), Fresh Graduate, Experienced (hardest). They weigh collaboration, attendance and delivery differently.
- **Ten levels**: each is an office with its own people and timetable. Later levels add colleagues, bosses and meetings. Finish a level without being Fired in the Routine trial to open the next one; progress is kept in the browser's local storage. "Unlock all levels" is there for demos.
- **Main menu**: the office sits full screen behind a translucent card. Start, then pick a career stage, then pick an office; each is its own step.
- **In play**: the office slides aside and a decision box comes in (from the right on wide screens, from the bottom on phones). Over the office are HUD plates for the character, the day and time/energy pips, and a dock of square buttons (Menu, People, Compare, SDG 8). In a decision, A/B/C or 1/2/3 pick an option and Enter confirms.
- **Everyone walks on their own**: the camera is fixed, the characters move by themselves, and you only make the decisions.
- **Compare plans**: replays your decisions under three trials (Routine, Commute disruption, Deadline pressure) and runs ACO and random search with 600 plans each, live, with a chart of best score against plans evaluated.

## Layout

| Path | What |
|---|---|
| `index.html`, `styles.css` | Page shell and UI styles |
| `js/sim.js` | Rules and scoring (pure, no DOM) |
| `js/aco.js`, `js/rng.js` | Ant colony search, random baseline, seeded random numbers |
| `js/game.js`, `js/ui.js` | Game flow and UI helpers |
| `js/levels/` | The ten levels as data |
| `js/render/` | The 3D office (Three.js) |
| `vendor/` | Three.js r170 and two pixel fonts, with their licences |
| `tests/` | `node --test tests/` |
| `docs/` | `simulation.md` (rules and search), `levels.md` (level data), `rendering.md` (3D view) |
| `DESIGN.md` | Visual design rules |

## Tests

```sh
node --test tests/
```

Needs Node 20 or newer and nothing else.
