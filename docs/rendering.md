# Rendering

The 3D office lives in `js/render/`. It is the only code that touches Three.js (`vendor/three.module.min.js`, r170, imported by relative path). The game (`js/game.js`) talks to it only through the API below, and the renderer never reads or changes game state. HTML UI (cards, HUD, dialogs) is not drawn in WebGL.

Look and feel follow DESIGN.md sections 1, 2, 4, 6 and 11.

## API

`js/render/index.js` exports one function:

```js
import { createRenderer } from './render/index.js';
const r = createRenderer({ canvas, overlay, reducedMotion });
```

- `canvas`: the `<canvas>` to draw into. `overlay`: an absolutely positioned `<div>` on top of the canvas, same size, where the renderer places name tags and speech bubbles as HTML elements projected from 3D positions.
- `reducedMotion`: boolean. When true, actors move without bob or walk animation and bubbles appear without a pop.

Returned object:

| Method | Does |
|---|---|
| `loadLevel(level, player)` | Clears the scene and builds the office for a level object (see docs/levels.md): only the rooms in `level.rooms`, one desk per colleague in `openOffice`, each boss in their `home` room. `player` is `{ name }`; the player actor has id `'player'` and starts in `lobby`. |
| `moveActor(id, roomId)` | The actor walks along walkable floor to a free standing spot in that room. Returns a Promise that resolves on arrival. A new call for the same actor replaces the old walk (the old promise still resolves). |
| `gather(ids, roomId)` | Moves several actors to a room at once (meetings). Promise resolves when all have arrived. |
| `sendHome(ids)` | Sends the given cast back to their home spots. Omit `ids` for everyone except the player. Returns a Promise. |
| `setHighlight(roomId or null)` | Marks the active room: `--xp` yellow outline on its rug plus a floating marker. Not colour only: the marker is a shape. |
| `showBubble(id, text, ms = 2500)` | Speech bubble above an actor. |
| `setTrust(id, value)` | Shows a bar and rounded trust score (0 to 100) under the name. Pass `null` or `undefined` to remove it. Cleared on level load. |
| `react(id, tone)` | Hops for `'good'` or shakes for `'bad'` for 500 ms, even while walking. Skipped with reduced motion. |
| `setBusy(ids)` | Replaces the list of actors excluded from making or receiving idle visits. Busy visitors walk home. Pass `[]` to clear. Cleared on level load. |
| `onTap(cb)` | Calls `cb(id, clientX, clientY)` on canvas click or tap. Uses the nearest actor within 40 px or `null` for empty space. Pass `null` to unregister. |
| `setInset(right, bottom, top = 0, left = 0)` | Fits the office into the part of the canvas the page leaves free: CSS pixels covered on the right, at the bottom (the decision box), at the top (the phone HUD and notes strip) and on the left (the wide-screen Notes card). Eases over 700 ms, or jumps with reduced motion. The canvas itself stays full screen. |
| `setIdle(on)` | Turns the autonomous routine on or off. While on, cast members who are not being moved by the game follow simple rules: work at their desk, sometimes visit a colleague, the break room or the printer, then return. The player actor never idles on its own. |
| `resize()` | Re-reads the canvas CSS size. Call on window resize. |
| `dispose()` | Stops the loop and frees GPU resources. |

Unknown actor or room ids reject or are ignored with a `console.warn`; they never throw inside the frame loop.

## Scene rules

- Fixed `OrthographicCamera` at the isometric angle (pitch 35.264 degrees, yaw 45 degrees). No user rotation. The whole floor fits in view at any aspect ratio, including a portrait phone.
- `OFFICE_Y_OFFSET` at the top of `js/render/view.js` moves the office up or down in CSS pixels without changing its size (positive is down). At 0 the office is centred in the space between the top inset and the decision box: `fit()` projects the corners of the slab and the back walls and centres that drawn box, not the floor's middle point (the walls rise above it and the slab hangs below). The game sets the top inset to the bottom of the HUD on every screen size, so the office sits in the middle of the blue space; keep the offset at 0 unless you want it off-centre on purpose.
- Floor slab 0.5 units thick floating over a flat `#0A66C2` backdrop with an offset blob shadow.
- Rooms are rectangles on one floor with tinted rugs and two back walls; nothing on the camera side blocks the view.
- Flat-shaded low-poly boxes, palette from DESIGN.md section 2, face shading by one directional light plus a hemisphere fill.
- Characters are small capsule people with different shirt colours. Bosses are visibly marked (for example a tie or darker suit).
- Pixel look: render to a low-resolution target and upscale with nearest filtering.
- Budget: under 60 draw calls, 30 fps or better on a phone.

## Pure helpers and tests

Layout and pathfinding are in modules that do not import Three.js, so they run under Node: `tests/render-layout.test.mjs` checks that every room in every level gets a non-overlapping rectangle, that every room is reachable from the lobby, and that standing spots are on walkable floor.

`render-demo.html` at the repo root loads Level 5 without the game and has buttons for each API method.
