# Level data

Each level is one ES module in `js/levels/levelNN.js` that default-exports a plain object. `js/levels/index.js` imports all ten and exports them as an ordered array. The exported object is pure data: no DOM, no imports. Small local helper functions that build repeated slots are fine. The simulation (`js/sim.js`), the search (`js/aco.js`) and the renderer (`js/render/`) all read this one shape. `js/levels/level05.js` is the reference example.

A level is one office and a three-day campaign. Levels differ in how many colleagues and bosses there are and how many decisions and meetings fill each day.

## Shape

```js
export default {
  id: 'level05',              // 'level01' .. 'level10'
  number: 5,
  title: 'The Full Office',   // short, shown on the level card
  summary: 'One manager, three colleagues, one meeting a day.',
  budgets: { time: 8, energy: 7 },                 // per day, reset each morning
  workTarget: { intern: 7, freshGraduate: 8, experienced: 9 }, // work credit needed per day for W = 100
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice'],
  cast: [ /* people, see below */ ],
  days: [ { slots: [ /* slot */ ] }, { slots: [] }, { slots: [] } ]  // exactly 3 days
};
```

### Rooms

`rooms` is a subset of these fixed ids, which the renderer knows how to draw:

`lobby`, `openOffice`, `meetingRoom`, `managerOffice`, `breakRoom`, `boardRoom`, `directorOffice`

`lobby` and `openOffice` are required in every level.

### Cast

```js
{ id: 'sina', name: 'Dr Sina', kind: 'boss', title: 'Manager', startTrust: 55,
  home: 'managerOffice', style: 'Values early, concise updates and reliable delivery.' }
```

- `id`: lowercase, unique in the level. Used as the key in trust effects.
- `kind`: `'boss'` (managers, supervisors, directors) or `'colleague'`.
- `startTrust`: 0 to 100.
- `home`: the room where this person normally sits.
- `style`: one sentence for the People journal.
- All names are fictional names. At least one boss and one colleague per level.

### Slot

```js
{ id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['sina'],
  title: 'Team meeting', situation: 'The stand-up starts in two minutes...',
  choices: [ /* exactly 3 */ ] }
```

- `id`: `d<day>s<slot>`, unique in the level.
- `type`: `'clockIn'` (sets work lateness; must be the first slot of every day), `'meeting'` (adds meeting lateness), or `'task'`.
- `room`: where the player walks for this decision. `with`: cast ids who are present.
- `scene`: the conversation played before the choices, 2 to 4 lines (see Dialogue below). `situation` stays: it is the fallback when a scene is missing and the text used in logs.
- Every day in a level has the same number of slots.

### Choice

```js
{ id: 'd1s3b', label: 'Join 10 minutes late with a summary',
  time: 1, energy: 1, work: 1, late: 10, trust: { sina: 3 },
  outcome: 'Dr Sina nods at the summary but notes the time.' }
```

- `id`: slot id plus `a`, `b` or `c`.
- `time`, `energy`: whole units, 0 or more, debited from the day's budget. A choice is feasible only if both budgets can pay for it.
- `work`: weighted work credit earned, 0 or more.
- `late`: minutes. Only read on `clockIn` and `meeting` slots; use 0 elsewhere.
- `trust`: map of cast id to change (positive or negative). Trust is clipped to 0..100 after each decision.
- `outcome`: one sentence for the day log and the better-week lists, and the fallback when `reply` is missing.
- `reply`: what is said back after this choice is picked, 1 or 2 lines (see Dialogue below).
- **Choice `c` must cost 0 time and 0 energy**, so every day can always be finished.
- Optional `rule`: one conditional trust adjustment, checked against trust *before* the choice is applied:

```js
rule: { ifTrust: 'erin', below: 45, then: { sina: -4 },
        note: 'Erin has already given Dr Sina her side, so the evidence lands flat.' }
```

### Dialogue

The game plays every decision as a short conversation, one line at a time, then the choices, then a reply.

```js
const line = (who, text) => ({ who, text });

scene: [
  line('narrator', 'Your first morning. It is 8:52 and the badge desk queue runs the length of the lobby.'),
  line('rowan', 'Morning. I am Rowan, I run intake. Your badge is at the front desk. We start at nine.'),
  line('you', 'Nine. With that queue, the lift is not going to make it.')
],
// on a choice
reply: [line('rowan', 'Thanks for saying so. The tray will keep until you are up.')]
```

- `who`: a cast id of this level, `'you'` (the player) or `'narrator'` (second person, present tense).
- `text`: at most 110 characters, so a line fits the phone sheet.
- A scene sets up who wants what and by when, and ends at the moment of decision without giving away the best option.
- A reply must agree with that choice's numbers: someone who loses trust does not sound pleased. Only people in the slot's `with` list or the choice's `trust` map speak.
- Write the reply for the usual reaction. If a speaker's hidden dislike is hit by the choice, the game replaces that speaker's lines with one short cold line (`COLD` in js/game.js), so words and trust never disagree.
- Never state a general like or dislike. Hidden preferences are rolled per run (docs/simulation.md) and the game reveals them itself.
- Slots built by a helper (a daily clock-in or meeting) take a scene and replies per day, so no two days read the same. `js/levels/level01.js` is the reference.

## Scoring (summary; full detail in docs/simulation.md)

Per day, per trial: `C = 0.5 x mean(boss trust) + 0.5 x mean(colleague trust)`, `A = 100 - 2 x work lateness - total meeting lateness`, `W = 100 x work earned / work target`, each clamped to 0..100. Difficulty sets the weights: Intern 45/35/20, Fresh Graduate 35/30/35, Experienced 30/20/50. A campaign score of 70+ is Retained, 55 to 70 Warning, below 55 Fired.

## Balance rules every level must meet

Checked by `tests/levels.test.mjs`:

- Picking choice `c` everywhere ends Fired on every difficulty.
- At least one plan ends Retained (70+) in the Routine trial on every difficulty.
- No single choice is best in every slot type: the strongest work choices must be too expensive to take all of them in one day.
- Dialogue: every slot has a `scene` of 2 to 4 lines and every choice a `reply` of 1 or 2, with known speakers and lines of at most 110 characters.

## Writing rules

- No emoji or pictograph characters anywhere. Plain text only.
- Original dialogue. No real people, companies or products.
- No student names, ids or group numbers.
