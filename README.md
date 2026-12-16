# DontGetFired

![DontGetFired: would you survive 3 days at work?](assets/cover.png)

**[Play it in your browser](https://mewhacks.github.io/dont-get-fired/)** - on a phone or a computer, with no install and no sign-up.

You are the new hire. You have three days, limited time and energy, and colleagues with likes and dislikes they will not tell you about. Finish the week and you are **Retained**, on a **Warning**, or **Fired**.

The game supports UN Sustainable Development Goal 8 (Decent Work and Economic Growth): a safe place to practise punctuality, collaboration and workload planning. Everything in it is fictional.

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
