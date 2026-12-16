import { buildLayout } from './layout.js';
import { findPath } from './path.js';
import { office, person, highlight } from './models.js';
import { createView, release } from './view.js';

const barks = ['Teh tarik, anyone?', 'Lunch where ah?', 'Aircond so cold!', 'Printer jam again.', 'Payday when?'];
const pick = items => items[Math.floor(Math.random() * items.length)];
const unknown = id => console.warn('Unknown office actor or room', id);

export function createRenderer({ canvas, overlay, reducedMotion = false }) {
  let view = createView(canvas);
  let inset = [0, 0, 0, 0], retry = 0;
  const actors = new Map();
  let layout, floor, marker, frame, disposed = false;
  let idle = false, nextVisit = 0, dirty = false;

  function clear() {
    for (const actor of actors.values()) {
      actor.resolve?.();
      actor.label.remove();
    }
    actors.clear();
    if (floor) release(floor);
    layout = floor = marker = null;
  }

  function loadLevel(level, player) {
    if (disposed) return;
    clear();
    layout = buildLayout(level);
    floor = office(layout);
    view.scene.add(floor);
    view.resize(layout);
    dirty = true;
    let colleague = 0;
    nextVisit = performance.now() + 5000;
    const roster = [...level.cast, { id: 'player', name: player.name, kind: 'player' }];
    roster.forEach(({ id, kind, name }, index) => {
      const home = layout.desks.get(id);
      const cell = id === 'player' ? layout.rooms.get('lobby').spots[0] : home;
      const label = document.createElement('div');
      label.className = 'dgf-anchor dgf-' + kind;
      const tag = document.createElement('span');
      tag.className = 'dgf-tag';
      tag.textContent = name;
      label.append(tag);
      overlay.append(label);
      const model = person(kind, kind === 'colleague' ? colleague++ : index);
      floor.add(model.group);
      const actor = { id, kind, home, cell, goal: cell, label, ...model, route: [], started: 0, index };
      actors.set(id, actor);
      pose(actor, performance.now());
    });
  }

  function showBubble(id, text, ms = 2500) {
    const actor = actors.get(id);
    if (!actor) return unknown(id);
    actor.bubble?.remove();
    actor.bubble = document.createElement('span');
    actor.bubble.className = 'dgf-bubble' + (reducedMotion ? '' : ' dgf-pop');
    actor.bubble.textContent = text;
    actor.label.append(actor.bubble);
    actor.expires = performance.now() + ms;
  }

  function setTrust(id, value) {
    const actor = actors.get(id);
    if (!actor) return unknown(id);
    if (value == null) {
      actor.meter?.remove();
      actor.meter = null;
      return;
    }
    if (!actor.meter) {
      actor.meter = document.createElement('span');
      actor.meter.className = 'dgf-trust';
      actor.meter.setAttribute('role', 'meter');
      actor.meter.setAttribute('aria-label', 'Trust');
      actor.label.append(actor.meter);
    }
    const meter = actor.meter;
    meter.dataset.tone = value >= 65 ? 'good' : value < 40 ? 'bad' : 'warn';
    meter.style.setProperty('--trust', value + '%');
    meter.textContent = Math.round(value);
    meter.setAttribute('aria-valuenow', value);
  }

  function react(id, tone) {
    if (reducedMotion) return;
    const actor = actors.get(id);
    if (!actor) return unknown(id);
    actor.reaction = { tone, start: performance.now() };
  }

  // Floating number or word that rises from an actor's head (trust changes, reactions).
  function popText(id, text, tone = 'good', ms = 1400) {
    const actor = actors.get(id);
    if (!actor) return unknown(id);
    const el = document.createElement('span');
    el.className = `dgf-float dgf-${tone}`;
    el.textContent = text;
    actor.label.append(el);
    setTimeout(() => el.remove(), ms);
  }

  function setHighlight(id) {
    dirty = true;
    if (marker) release(marker);
    marker = null;
    if (id === null) return;
    const room = layout?.rooms.get(id);
    if (!room) return unknown(id);
    marker = highlight(room);
    floor.add(marker);
  }

  // A desk is always reserved for its owner, even during a meeting.
  function freeSpots(actor, room) {
    const taken = new Set();
    for (const other of actors.values()) if (other !== actor) taken.add(other.goal);
    return room.spots.filter(p => !p.owner && !taken.has(p));
  }

  function walk(actor, goal, visit = null) {
    actor.resolve?.();
    actor.resolve = null;
    actor.visit = visit;
    actor.goal = goal;
    actor.route = findPath(actor.cell, goal) ?? [];
    dirty = true;
    actor.started = performance.now();
    if (!actor.route.length) return Promise.resolve();
    return new Promise(resolve => { actor.resolve = resolve; });
  }

  function moveActor(id, roomId) {
    const actor = actors.get(id), room = layout?.rooms.get(roomId);
    if (!actor || !room) {
      unknown(actor ? roomId : id);
      return Promise.resolve();
    }
    if (actor.home.room === roomId) return walk(actor, actor.home);
    // Leave extra room between meeting guests when space permits.
    const spots = freeSpots(actor, room);
    const guests = [...actors.values()].filter(a => a !== actor && a.goal.room === roomId);
    const spread = spots.find(p => guests.every(a => Math.hypot(p.x - a.goal.x, p.z - a.goal.z) >= 4));
    return walk(actor, spread ?? spots[0]);
  }

  function gather(ids, roomId) {
    return Promise.all(ids.map(id => moveActor(id, roomId)));
  }

  function sendHome(ids = [...actors.keys()].filter(id => id !== 'player')) {
    return Promise.all(ids.map(id => {
      const actor = actors.get(id);
      return actor ? walk(actor, actor.home) : unknown(id);
    }));
  }

  function recallVisitor(actor) {
    if (actor.visit && !actor.visit.returning) walk(actor, actor.home, { returning: true });
  }

  function setBusy(ids) {
    for (const actor of actors.values()) actor.busy = false;
    for (const id of ids) {
      const actor = actors.get(id);
      if (!actor) { unknown(id); continue; }
      actor.busy = true;
      recallVisitor(actor);
    }
  }

  function setIdle(on) {
    idle = on;
    nextVisit = performance.now() + 5000;
    if (!on) actors.forEach(recallVisitor);
  }

  function visit(now) {
    nextVisit = now + 4500 + Math.random() * 3500;
    const cast = [...actors.values()].filter(a => a.id !== 'player');
    if (cast.filter(a => a.visit).length >= 2) return;
    const available = cast.filter(a => !a.busy && a.cell === a.home);
    const actor = pick(available.filter(a => !a.visit && !a.route.length));
    if (!actor) return;
    const friend = pick(available.filter(a => a !== actor && a.kind === 'colleague'));
    const destinations = [...layout.rooms.values()].map(room => ({ room, x: room.x, z: room.z }));
    if (friend) destinations.push({ room: layout.rooms.get(friend.home.room), x: friend.home.x, z: friend.home.z });
    const { room, x, z } = pick(destinations);
    const distance = p => Math.hypot(p.x - x, p.z - z);
    const goal = freeSpots(actor, room).sort((a, b) => distance(a) - distance(b))[0];
    if (goal) walk(actor, goal, { pauseUntil: 0 });
  }

  function pose(actor, now) {
    const { group, body, feet, route, label } = actor;
    const elapsed = Math.max(0, now - actor.started);
    const idleStep = Math.floor(now / 650 + actor.index) % 2;
    if (route.length && actor.walkStep !== Math.floor(elapsed * .03)) dirty = true;
    actor.walkStep = Math.floor(elapsed * .03);
    const progress = reducedMotion ? 0 : actor.walkStep / 3;
    if (route.length) {
      const index = reducedMotion ? route.length : Math.floor(progress);
      if (index >= route.length) {
        dirty = true;
        actor.cell = actor.goal;
        actor.route = [];
        actor.resolve();
        actor.resolve = null;
      } else if (index > 0) actor.cell = route[index - 1];
    }
    const next = actor.route[Math.floor(progress)];
    const { x, z } = actor.cell;
    const fraction = next ? progress % 1 : 0;
    group.position.set((x + .5) / 2, .028, (z + .5) / 2);
    if (next) {
      group.position.x += (next.x - x) * fraction / 2;
      group.position.z += (next.z - z) * fraction / 2;
      group.rotation.y = Math.atan2(next.x - x, next.z - z);
    } else group.rotation.y = Math.PI / 4;
    if (!reducedMotion) {
      const step = Math.floor(elapsed / 100) % 4;
      feet.rotation.y = next ? [.68, 0, -.68, 0][step] : 0;
      const bob = .052 * (next ? step % 2 : idleStep);
      if (body.position.y !== bob) dirty = true;
      body.position.y = bob;
      if (actor.reaction) {
        const { tone, start } = actor.reaction;
        const t = (now - start) / 500;
        dirty = true;
        body.rotation.z = 0;
        if (t >= 1) actor.reaction = null;
        else if (tone === 'good') group.position.y += .22 * Math.abs(Math.sin(2 * Math.PI * t));
        else if (tone === 'bad') body.rotation.z = .24 * Math.sin(6 * Math.PI * t) * (1 - t);
      }
    }
    if (actor.visit?.returning && !next) actor.visit = null;
    if (actor.visit && !next) {
      if (!actor.visit.pauseUntil) {
        actor.visit.pauseUntil = now + 2700;
        if (!actor.bubble) showBubble(actor.id, pick(barks), 2100);
      } else if (now >= actor.visit.pauseUntil) walk(actor, actor.home, { returning: true });
    }
    if (actor.bubble && now >= actor.expires) {
      actor.bubble.remove();
      actor.bubble = null;
    }
    actor.screen = view.project(group.position, label);
  }

  function tick() {
    frame = requestAnimationFrame(tick); // first, so one bad frame never stops the loop
    const now = performance.now();
    if (layout) {
      if (idle && now >= nextVisit) visit(now);
      for (const actor of actors.values()) pose(actor, now);
      if (dirty) {
        view.draw();
        dirty = false;
      }
    }
  }
  frame = requestAnimationFrame(tick);

  // Hover and tap share the same 40px radius around each projected body.
  let hoverCb = null, tapCb = null, hovered = null;
  function actorAt(e) {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left, py = e.clientY - rect.top;
    let best = null, bestD = 40;
    for (const a of actors.values()) {
      if (!a.screen) continue;
      const d = Math.hypot(a.screen[0] - px, a.screen[1] + 34 - py);
      if (d < bestD) { best = a; bestD = d; }
    }
    return best ? best.id : null;
  }
  function onPointer(e) {
    if (!hoverCb || !layout) return;
    const id = actorAt(e);
    if (id !== hovered) { hovered = id; canvas.style.cursor = id ? 'pointer' : ''; }
    hoverCb(id, e.clientX, e.clientY);
  }
  function onLeave() { hovered = null; hoverCb?.(null); }
  function onClick(e) {
    if (tapCb && layout) tapCb(actorAt(e), e.clientX, e.clientY);
  }
  const events = { pointermove: onPointer, pointerleave: onLeave, click: onClick,
    webglcontextlost: onLost, webglcontextrestored: onRestored };
  const listen = method => Object.entries(events).forEach(([type, fn]) => canvas[method](type, fn));
  listen('addEventListener');

  // The browser can drop the 3D context at any time. Show the still picture (CSS .no3d) meanwhile,
  // and if the context does not come back by itself, start again on a new canvas.
  function still(on) { canvas.parentElement.classList.toggle('no3d', on); }
  function onLost() { still(true); clearTimeout(retry); retry = setTimeout(rebuild, 1000); }
  function onRestored() { clearTimeout(retry); still(false); dirty = true; }
  function rebuild() {
    const next = canvas.cloneNode();
    let fresh;
    try { fresh = createView(next); } catch { retry = setTimeout(rebuild, 3000); return; }
    listen('removeEventListener');
    view.dispose();
    canvas.replaceWith(next);
    canvas = next;
    view = fresh;
    listen('addEventListener');
    if (floor) view.scene.add(floor);
    view.resize(layout);
    view.setInset(inset[0], inset[1], false, inset[2], inset[3]);
    still(false);
    dirty = true;
  }
  const onHover = (cb) => { hoverCb = cb; };
  const onTap = (cb) => { tapCb = cb; };

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    clearTimeout(retry);
    listen('removeEventListener');
    clear();
    view.dispose();
  }

  function resize() {
    if (disposed) return;
    view.resize();
    // Resizing clears the canvas. Redraw at once so the office stays visible while its
    // container animates between the menu and play layouts.
    view.draw();
    dirty = true;
  }

  // r, b and top: pixels of the screen covered by UI on the right, bottom and top.
  function setInset(r, b, top = 0, left = 0) {
    inset = [r, b, top, left];
    if (!disposed) view.setInset(r, b, !reducedMotion, top, left);
  }

  return { onHover, onTap, setInset, loadLevel, moveActor, gather, sendHome, setHighlight,
    showBubble, popText, setTrust, react, setBusy, setIdle, resize, dispose };
}
