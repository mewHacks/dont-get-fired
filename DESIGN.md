# DESIGN.md — "LinkedQuest" Career Sim (v2)

> **World = pixel-art isometric office** (Game Dev Story) on a **chunky floating slab with flat cast shadow** (Good Job!).
> **UI = clean LinkedIn chrome** (rounded white cards, blue pills, profile-level bar, bottom nav).
> Pixel art lives *in the world*; the interface around it stays crisp and readable.
> **End goal: real 3D.** Sections 1–9 define the look; **Section 11 defines the true 3D build** (Three.js). The CSS sample is just a preview of that look.

## 1. Three layers (don't mix their rules)
| Layer | Style | Rules |
|---|---|---|
| **Backdrop** | Flat LinkedIn blue `#0A66C2` with big soft blobs (`#2F6FEB`, `#004182`) like the LinkedIn promo art | No texture. Slab casts a flat offset shadow `#004182 @ 55%`. |
| **World** | Isometric 2:1, pixel sprites, `image-rendering: pixelated` | Chunky slab (20px thick), back walls with windows, low furniture, 1px darker pixel outline on sprites only. |
| **UI** | LinkedIn-like: white cards, radius 12–16, system sans | Pixel font only for numbers & speech bubbles. |

## 2. Color tokens
| Token | Hex | Use |
|---|---|---|
| `--li-blue` | `#0A66C2` | Brand, primary pill, backdrop |
| `--li-blue-dark` | `#004182` | Shadows, pressed, dark faces |
| `--li-blue-bright` | `#2F6FEB` | Backdrop blobs, progress fill |
| `--li-blue-light` | `#70B5F9` | Monitors, glass, links |
| `--li-bg` | `#F3F2EF` | Cards' page bg, floor cream |
| `--white` | `#FFFFFF` | Cards, bubbles, walls |
| `--ink` | `#191919` / secondary `#666666` | Text |
| `--wood` | `#B98B5E` / dark `#8A6440` | Desks, benches (Game-Dev-Story warmth) |
| `--xp` | `#F5B800` | Coins, rep, highlights (Good Job! yellow) |
| `--good` `#2FB36D` · `--bad` `#E5484D` | Promotion / burnout |

Department trims (rugs + wall bands): Engineering `#0A66C2` · Design `#E07A5F` · Sales `#2FB36D` · HR `#9B5DE5` · Finance `#F5B800` · Exec `#191919`.
Face shading on any block: **top = base, front = −15% L, left = −32% L.** Flat, no gradients.

## 2b. Icons (no emoji, ever)
- **Never use emoji or Unicode pictograph glyphs** in UI, copy, labels or code. Use SVG icons only.
- **Set:** [Lucide](https://lucide.dev) (outline, 24px grid, 2px stroke, round caps/joins), `stroke="currentColor"`, no fill, so icons inherit text color. Sizes 16 / 20 / 24.
- **In-world pixel icons** (coins, badges, item pickups): 16×16 or 32×32 pixel-art sprites, same palette, 1px dark outline.
- **Mapping:** home `house` · network `users` · post `square-plus` · alerts `bell` · jobs `briefcase` · reputation/coins `coins` · progress check `check` · goal `star` · energy `zap` · focus `target` · time `clock` · skill `graduation-cap`.
- Icons are decorative unless alone on a button: add `aria-label` for icon-only buttons, `aria-hidden="true"` otherwise.

## 3. Typography
- **UI:** `-apple-system, "Segoe UI", Inter, sans-serif` — 14/16/20, weights 400/600/700 (LinkedIn-like).
- **Numbers + speech bubbles + level labels:** `Press Start 2P` 8–12px (Game Dev Story stat numbers, "Schau!"/"Morgen!" bubbles).
- Dialogue body (long text): `VT323` 22px for charm, or UI sans if > 2 lines.

## 4. World rules
- Tile 64px, wall height 40, slab thickness 20, furniture 12–28.
- Rooms = tinted rug floor + **two back walls** (white, with window panes & dept-color band) so the interior is always visible.
- Sprites are **billboards** (counter-rotate `rotateZ(45deg) rotateX(-60deg)`), 24×42, 4-frame walk, 2-frame idle bob.
- Props to draw: desks+monitors, chairs, plants, vending machine, whiteboard, reception desk, fish tank, bookshelf, coffee table, elevator.
- **Speech bubble** above NPCs: white, 3px `#0B2545`-tint border, tail at bottom, pixel font 8px. Short barks ("Coffee?", "Synergy!", "Ping me").

## 5. UI components (LinkedIn-style)
- **Profile card (top-left):** circular avatar, name, headline ("Associate · Engineering"), **Profile level** bar: segmented blue progress with `check` checkpoint nodes and a `star` goal node (copy from reference).
- **Bottom stat strip (Game Dev Story):** white bar, icon + pixel number per stat — Hype/Rep, Coins, Skill, Network, Energy.
- **Bottom nav:** Home · My Network · Post(+) · Alerts(red dot) · Jobs — 5 items, active = blue with 2px underline.
- **Primary button:** pill, `--li-blue`, white 600 text, radius 999. Secondary: white, 1px blue border, blue text.
- **Dialogue / event card:** bottom sheet, radius 16 16 0 0, portrait avatar, choice buttons as stacked pills.
- **Toast ("Connection request"):** card with avatar, name, Accept / Ignore pills.
- **Reaction chips:** icon + label (`thumbs-up` Like · `message-square` Comment · `share-2` Share · `send` Send) used as in-game actions on NPC posts.

## 5b. UI as built (game HUD, replaces the LinkedIn chrome above)
The shipped game does not use the profile card, bottom stat strip or bottom nav from section 5. The interface is a game HUD in the same palette:
- **Frames:** square corners, 3px `#0B2545` border, hard 5px drop shadow, no blur shadows. Buttons are chunky and sink 5px when pressed; primary is `--xp` yellow with navy text.
- **Type:** `Press Start 2P` for titles, labels, buttons and numbers; `VT323` 22px for situation and outcome lines; UI sans for longer text.
- **Main menu:** office full screen and centred, with a white 50% translucent card on top. The title screen states the game in one line and has Start (a returning player: Play) with two small buttons under it: "Choose office and stage" (a returning player: "Change career stage") and "Your name: ...". Start takes a new player straight into Level 1 as an Intern under a random fictional name that matches no cast member; office select is 5 x 2 tiles.
- **Play:** the office stays full screen and the decision box rises along the bottom, dialogue-game style: conversation first, then the options side by side (stacked on phones), with the office centred in the space above; the decision appears at once and the walk to the room plays in the background. The box holds only the conversation and the options (or the reply and Next); each option is its label plus one row of icons (style icon, time, energy, work, trust arrows, minutes late). Everything else (day and room, tips, first impression, people in the scene, later today, and after a pick what changed) goes in a Notes card: on wide screens a 300px card on the left under Job security, with the office centred beside it; on phones a one-line strip under the Job security row that opens on tap. On phones the box is a floating card only as tall as its content (it scrolls past 60% of the screen), the dock buttons sit on the Job security row, and the office is centred in the blue space between the notes strip and the card, following the card's real height: lower during the conversation, easing up when the options appear. HUD plates sit over the office: character, day with decision pips, time and energy pips, the briefcase work-done counter and the Job security meter (0 to 100, marks at 55 and 70). A dock of square icon buttons replaces the nav bar: Menu, People, How to play.
- **Dialogue:** each decision opens with a dialogue box in the decision card: speaker face, name and job title, the line typed out, "Tap to continue" and Skip. The narrator has no face and is set in italics. When the last line ends the box shrinks to that line and the options appear under it; the reply after a choice plays the same way, then Next.
- **Pop-ups:** navy title bar, red square close button.

## 6. Motion
- World: pixel `steps()` only (bob, walk, bubble pop in 2 steps).
- UI: 150–200ms ease-out (LinkedIn feel). Progress bar fills segment by segment.
- Level-up: white flash 2 frames + yellow confetti squares + "Profile level: Senior" card.
- `prefers-reduced-motion`: no bob/typewriter/confetti.

## 7. Game structure
Lobby → elevator → floors (Engineering, Design, Sales, HR, Finance, Executive). Each: 3–5 NPCs, 1 boss, 1 mini-challenge.
Ladder: Intern → Associate → Senior → Lead → Director → VP. Events: coffee chat, review, reorg, recruiter DM, layoff scare.

## 8. Accessibility
Contrast ≥ 4.5:1; never color-only state; all actions keyboard reachable; focus ring 3px `--xp`; bubbles also appear in a log.

## 9. CSS starter
```css
:root{--li-blue:#0A66C2;--li-blue-dark:#004182;--li-blue-bright:#2F6FEB;--li-blue-light:#70B5F9;
 --li-bg:#F3F2EF;--wood:#B98B5E;--xp:#F5B800;--ink:#191919}
.world,.world *{image-rendering:pixelated}
.card{background:#fff;border-radius:16px;box-shadow:0 2px 0 rgba(0,0,0,.08),0 8px 24px rgba(0,74,130,.25)}
.pill{background:var(--li-blue);color:#fff;font:600 14px system-ui;border:0;border-radius:999px;padding:10px 18px}
.px{font-family:'Press Start 2P',monospace}
```

## 10. Don'ts
No pixel-font paragraphs, no gradients in the world, no rounded corners on world blocks, no more than 3 hues per room, no real LinkedIn logo/trademark — use a generic `in`-style tile.

## 11. True 3D build (target)
**Stack:** Three.js (or React Three Fiber + drei) · Vite · TypeScript. No heavy engine needed.

**Look = "Good Job! meets Game Dev Story" in real 3D:**
- **Camera:** `OrthographicCamera`, iso angle (pitch 35.264°, yaw 45°), zoom 40–80. Player can *snap-rotate* in 90° steps and scroll to zoom. Never free-fly.
- **Models:** low-poly, flat-shaded (`MeshStandardMaterial({flatShading:true})`), chunky bevels, no textures except a 16×16 palette atlas. Characters are faceless capsule-people (Good Job!) with a pixel face decal, or voxel-style (~0.9 unit tall).
- **Pixel look in 3D:** render to a low-res target (≈ 480×270) and upscale with `NearestFilter` — gives true pixel-art edges on 3D geometry. Add 1px outline pass (Sobel on depth/normal) in `--ink` `#0B2545`.
- **Lighting:** one directional "sun" (warm white, shadow map 2048, soft PCF), one hemisphere fill (`#DCEBF9` sky / `#B98B5E` ground). No bloom, no HDR. Baked-looking and cheerful.
- **Slab:** floor is a box, 0.5 unit thick, floating over a flat LinkedIn-blue backdrop plane with a big offset blob shadow.
- **Rooms:** modular 8×8 unit cells; back walls hidden-on-near-side (cutaway walls fade to 15% opacity when they'd occlude the camera).
- **Departments (one cell each, color-coded trim):** Engineering · Design · Sales · HR · Finance · Executive, stacked as **floors** — elevator transitions = camera slides up one floor (300ms, stepped 6 frames).
- **Props kit (≈ 25 models):** desk, monitor, chair, plant, vending machine, whiteboard, reception desk, fish tank, bookshelf, sofa, coffee table, elevator, meeting table, server rack, printer, water cooler.
- **Characters:** 1 base rig, 6 body shapes × palette-swapped shirts/hair. Idle (2 frames bob), walk (4), sit-at-desk, talk. Name tag + speech bubble as HTML overlays projected from 3D position (`Vector3.project`).
- **Interaction:** click/tap NPC or prop → camera eases to 1.5× zoom, dialogue card (Section 5) slides up. Hover = 1px yellow `--xp` outline.
- **Performance budget:** < 150k tris, < 60 draw calls (instance desks/chairs/plants), 60 fps on a mid laptop and ≥ 30 fps on phone. Shadows only for the sun.
- **Asset sources:** Blender → `.glb` (gltf-transform + Draco), or free kits (Kenney "Furniture Kit", Quaternius) re-colored to this palette.

**Layer split at runtime:** `<canvas>` (3D world) under an HTML/CSS UI layer (Sections 5–6). UI never renders in WebGL.

**Milestones:** 1) blank iso slab + orbit snap → 2) one room with props → 3) NPCs + dialogue → 4) 6 floors + elevator → 5) pixel/outline post-process polish.
