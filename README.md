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

1. **Start**: press Start on the title screen and you go straight into Level 1 as an Intern - no career stage, office or name step first. Until you name yourself you play under a random fictional name (such as Alex or Riley, never the name of a colleague in any office), kept in this browser. Under Start, two small buttons let anyone choose instead: "Choose office and stage" (career stage, then office) and "Your name: ...". A static page cannot know who the visitor is, so there is no sign-in or account name. The title screen says in one line what the game is, and a line under it says how the game supports SDG 8, with an "About SDG 8" link. A returning player (a saved name or a cleared level) sees Play (office screen), "Change career stage" and "Your name". Naming is optional: it is also offered on the final review and on the office screen ("Playing as ...: change"). Progress, name and age are saved in the browser. For demos, open the page with `?debug` (for example `index.html?debug`) to show an "Unlock all" toggle on the office screen; without `?debug` the toggle is hidden and has no effect.
2. **Play a week**: three days of decisions. Each decision plays like a dialogue game: a short conversation, one line at a time (tap, Space or Enter for the next line, Skip to jump ahead), then three options, then what is said back. The HUD shows work done today against today's target (briefcase counter), which stops at the target because extra work earns nothing, and a Job security meter: one bar from 0 to 100 with marks at 55 (fired below) and 70 (safe), showing where the week stands if it ended now (finished days plus the day in progress); it moves after every decision. The dialogue box holds only the conversation and the options; everything else is in the Notes card (on the left under Job security on wide screens, a one-line strip under the HUD on phones that opens on tap and opens by itself while the first tips show). Each option shows one row of icons: its style, what it costs (time, energy) and what it gives: work credit, whose trust goes up or down by how much, and minutes late; hidden likes and dislikes are not in that preview. The Notes card shows the day and room, the people in the scene with their trust and known likes and dislikes, and a line saying what is still to come today and the most time and energy it could need. The decision appears at once and the walk to the room plays in the background. After a choice the box plays the reply and then Next, while the Notes card lists exactly what changed (the phone strip shows the short version, such as "Rowan 55→59 · 5 min late") (each person's trust before and after, work done, lateness), what is left today, and which options of the next decision can no longer be afforded. A/B/C or 1/2/3 pick an option immediately. The day review shows the week so far against the 55 and 70 lines.
3. **See a better week**: the final review puts Replay (same people, same hidden preferences, everything learned kept) and Next level directly under the verdict and score, with "What they were really like" folded away under the ending. A line under the ending points to "See a better week" (a primary button). It leads with your score next to the better week's score on the same basis (a normal week) and the first three changes; the search section underneath is open by default and shows the live ACO versus random search chart, the three-trial comparison, seed and sliders. The Score details section also links SDG 8 to what the review rewards.
4. **Share**: download your score and ending as an image from the final review.

The **?** button (also available during play, in the dock next to Menu and People) runs the spotlight tour, which has eight steps including the conversation and the Job security meter. It no longer opens automatically; a first-ever run shows a one-line hint on its first two decisions instead.

## Hidden personalities and endings

- Every choice has a **style**: On time, Heads-up (tell people early) or Late for arrivals and meetings; Solo, Team up or Skip for tasks. The style shows as a tag on each option.
- Each person gets one hidden **like** (prompt, upfront, solo or team) and one hidden **dislike** (late, skip, solo, upfront or team), never the same style as the like. A choice they like adds 10 trust (`PREF_BONUS`), one they dislike removes 10, on top of the normal trust changes. Only people the choice touches react: those named in its trust map, those listed in the slot's `with`, and for clock-in slots every boss.
- At the start of a run one true preference (the like or the dislike, picked at random) of each boss is already known as a "First impression", shown on the first decision and in the People panel. Other preferences are revealed when you see them react, then appear in the People panel, the Notes card, and a hover card when you point at a character in the office.
- "Replay, same people" on the final review restarts the same office with the same hidden preferences and keeps everything you learned. Starting an office from the menu, or moving to the next level, rolls new people. Preferences are rolled by `rollPrefs(level, rng)` with an injected random source, so `js/sim.js` stays pure.
- The final review shows an **ending** (Lone Wolf, Team Player, Clockwork, Straight Talker or Corner-Cutter), how many likes you matched and dislikes you tripped, and everyone's real preferences.
- Note: the better-week search runs on the real hidden preferences, so its suggested plan can reveal them.

## Balance note

Measured over 1,500 random casts per office and stage, picking the first affordable option never ends in Fired and is Retained in almost every run on Levels 1 to 6; the levels themselves have not been rebalanced.

## Look and sound

- LinkedIn palette and system font, with chunky 3D-style buttons and neutral borders. No emoji; icons are Lucide-style SVGs. See `DESIGN.md` for the original rules (its pixel-art notes are partly superseded).
- The office is a low-poly 3D scene rendered at the screen's real resolution. The canvas is always full screen and the camera centres the office above the dialogue box, which sits along the bottom of the screen like a dialogue game, animating when a run starts.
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
