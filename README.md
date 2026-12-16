# DontGetFired

![DontGetFired: a career survival game](assets/cover.png)

A career survival game that runs entirely in the browser. You are a new employee in a fictional office. Over a three-day week you decide how to spend limited time and energy, learn what each colleague secretly likes and dislikes, and a performance review says Retained, Warning or Fired. You also get an ending that describes how you worked. Afterwards an Ant Colony Optimization search plans the same week, next to a random-search baseline, so you can see which decisions it would change.

It supports UN Sustainable Development Goal 8 (Decent Work and Economic Growth): a safe place to practise punctuality, collaboration and workload planning. Everything in it is fictional.

## Play

Serve the folder with any static web server, then open it in a browser:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

Opening `index.html` directly (a `file://` address) does not work, because browsers block JavaScript modules there. After pulling changes, hard-refresh (Cmd/Ctrl+Shift+R) to bypass the cache.

There is no build step, no install, no login and no network request: only HTML, CSS and JavaScript modules with relative paths, so the folder also works as a GitHub Pages project site.

## What you do

1. **Start**: pick a career stage (Intern, Fresh Graduate, Experienced), an office (ten levels, unlocked by beating the one before), and name your character once. Progress, name and age are saved in the browser. For demos, open the page with `?debug` (for example `index.html?debug`) to show an "Unlock all" toggle on the office screen; without `?debug` the toggle is hidden and has no effect.
2. **Play a week**: three days of decisions. Click an option or press A, B or C. Hover an option to preview its cost. Characters react, and you get a verdict, an ending and a day-by-day log.
3. **See a better week**: a plain list of what you could change. The technical section underneath compares ACO with random search under three trials (Routine, Commute disruption, Deadline pressure).
4. **Share**: download your score and ending as an image from the final review.

The **?** button runs a short spotlight tour, shown automatically the first time you reach a decision.

## Hidden personalities and endings

- Every choice has a **style**: On time, Heads-up (tell people early) or Late for arrivals and meetings; Solo, Team up or Skip for tasks. The style shows as a tag on each option.
- Each person gets one hidden **like** and one hidden **dislike**, rolled fresh every run. A choice they like adds 6 trust, one they dislike removes 6, on top of the normal trust changes.
- You start with only a first impression. A person's preference is revealed when you see them react, then it appears in the People panel, in the decision card, and in a hover card when you point at a character in the office.
- The final review shows an **ending** (Lone Wolf, Team Player, Clockwork, Straight Talker or Corner-Cutter), how many likes you matched and dislikes you tripped, and everyone's real preferences.
- Note: the better-week search runs on the real hidden preferences, so its suggested plan can reveal them.

## Look and sound

- LinkedIn palette and system font, with chunky 3D-style buttons and neutral borders. No emoji; icons are Lucide-style SVGs. See `DESIGN.md` for the original rules (its pixel-art notes are partly superseded).
- The office is a low-poly 3D scene rendered at the screen's real resolution. The canvas is always full screen and the camera centres the office in the space the decision card leaves free, animating when a run starts.
- Sound effects are synthesised with Web Audio (no audio files): clicks, good and bad outcomes, likes and dislikes, end of day and the final result. A Sound button on the main menu mutes them and remembers the setting.
- Accessibility: respects reduced-motion, keyboard shortcuts for choices, labels on icons and meters, and a text description of everything in the 3D view.

## Layout

| Path | What |
|---|---|
| `index.html`, `styles.css` | Page shell and UI styles |
| `js/sim.js` | Rules and scoring, hidden preferences, endings (pure, no DOM) |
| `js/aco.js`, `js/rng.js` | Ant colony search, random baseline, seeded random numbers |
| `js/game.js` | Game flow, screens, feedback, hover card |
| `js/ui.js` | DOM helpers, icons, modals, chart |
| `js/tour.js` | How to play tour |
| `js/sfx.js` | Sound effects and mute |
| `js/levels/` | The ten levels as data |
| `js/render/` | The 3D office (Three.js) |
| `assets/` | SDG 8 icon |
| `vendor/` | Three.js r170 and fonts, with their licences |
| `tests/` | Rules, level data and layout tests |
| `docs/` | `simulation.md` (rules and search), `levels.md` (level data), `rendering.md` (3D view) |
| `DESIGN.md` | Visual design rules |

## Tests

```sh
node --test tests/*.test.mjs
```

Needs Node 20 or newer and nothing else. The tests cover the rules, scoring, search and level data. They do not cover the UI, sound or 3D view, which have only been checked by hand.
